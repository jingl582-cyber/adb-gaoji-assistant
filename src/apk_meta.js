};
/**
 * 从 APK / APKS / APKM / XAPK 里读取「安装包库」需要的元数据。
 *
 * 为什么单独一个模块：V1.2.1 起 `apk_package_reader.js` 只负责读包名，
 * 那套「字符串池 + manifest 起始标签」的定位逻辑已经很稳，直接复用它的
 * readZipEntry / readStringPool / listZipEntries，不改动原文件，零回归。
 *
 * 本模块新增的能力：
 *   - versionCode / versionName / split（二进制 AndroidManifest 的属性）
 *   - 分包格式（.apks/.apkm/.xapk）里挑 base.apk 再读
 *
 * 全程只读本地文件，不联网、不调外部工具（无 aapt 依赖）。
 */
'use strict';

const fs = require('fs');
const path = require('path');
const reader = require('./apk_package_reader');

/** 安卓资源类型：0x10–0x1f 是各种整数，versionCode 一定落在这里。 */
function isIntType(dataType) {
  return dataType >= 0x10 && dataType <= 0x1f;
}

/**
 * 解析二进制 XML 里 manifest 起始标签的全部属性。
 *
 * 返回 [{ name, rawValue, typedValue, dataType }]；
 * name 已由字符串池还原成文本（如 'package' / 'versionCode'）。
 * 定位方式与 apk_package_reader.packageFromBinaryManifest 完全一致
 * （extStart = offset + 16，attributeStart 相对 attrExt 起点）。
 */
function readManifestAttributes(xml) {
  const strings = reader.readStringPool(xml);
  if (!strings.length) return [];

  let offset = 8;
  while (offset + 16 <= xml.length) {
    const type = xml.readUInt16LE(offset);
    const size = xml.readUInt32LE(offset + 4);
    if (size <= 0 || offset + size > xml.length) break;

    if (type === 0x0102) { // RES_XML_START_ELEMENT_TYPE
      const extStart = offset + 16;
      if (extStart + 20 <= xml.length) {
        const nodeName = xml.readUInt32LE(extStart + 4);
        if (nodeName < strings.length && strings[nodeName] === 'manifest') {
          const attributeStart = xml.readUInt16LE(extStart + 8);
          const attributeSize = xml.readUInt16LE(extStart + 10);
          const attributeCount = xml.readUInt16LE(extStart + 12);
          const stride = attributeSize >= 20 ? attributeSize : 20;
          const attrsStart = attributeStart >= 20 ? extStart + attributeStart : extStart + 20;

          const out = [];
          for (let i = 0; i < attributeCount && i < 256; i += 1) {
            const at = attrsStart + i * stride;
            if (at + 20 > xml.length) break;
            const nameIdx = xml.readInt32LE(at + 4);
            const rawIdx = xml.readInt32LE(at + 8);
            const dataType = xml[at + 15];
            const typedValue = xml.readUInt32LE(at + 16);
            out.push({
              name: nameIdx >= 0 && nameIdx < strings.length ? strings[nameIdx] : '',
              rawValue: rawIdx >= 0 && rawIdx < strings.length ? strings[rawIdx] : '',
              typedValue,
              dataType
            });
          }
          return out;
        }
      }
    }
    offset += size;
  }
  return [];
}

/**
 * 从属性列表里挑出版本信息。
 *
 * 包名刻意不在这里取：AXML 的 `package` 属性有时把值放在 rawValue、
 * 有时放在 typedValue 指向的字符串池索引，坑很多。统一交给
 * apkMetaFromBuffer 用 apk_package_reader 里经过实机验证的
 * packageFromBinaryManifest / packageFromStringPool 兜底，零回归。
 */
function metaFromAttributes(attrs) {
  const meta = { versionCode: null, versionName: '', split: '' };
  for (const attr of attrs) {
    if (attr.name === 'versionCode') {
      // versionCode 是 TYPE_INT_DEC（0x10）；老式写法也可能落在 rawValue
      if (isIntType(attr.dataType) && attr.typedValue > 0) meta.versionCode = attr.typedValue;
      else if (/^\d+$/.test(attr.rawValue)) meta.versionCode = Number(attr.rawValue);
    } else if (attr.name === 'versionName') {
      // 指向 @string/xxx 资源时 rawValue 为空，只能拿到资源 ID，如实留空
      meta.versionName = attr.rawValue || '';
    } else if (attr.name === 'split') {
      meta.split = attr.rawValue || '';
    }
  }
  return meta;
}

/** 读一个 APK 的元数据；读不到返回空壳，绝不抛。 */
function apkMetaFromBuffer(buffer) {
  const empty = { packageName: '', versionCode: null, versionName: '', split: '' };
  try {
    const xml = reader.readZipEntry(buffer, 'AndroidManifest.xml');
    if (!xml) return empty;
    const attrs = readManifestAttributes(xml);
    const meta = metaFromAttributes(attrs);
    // 包名复用 V1.2.1 起实机验证过的两条路径，不在本模块重造解析
    meta.packageName = reader.packageFromBinaryManifest(xml)
      || reader.packageFromStringPool(xml) || '';
    return meta;
  } catch (error) {
    return empty;
  }
}

/** 读单个 .apk 文件。 */
function apkMetaFromApk(apkPath) {
  try {
    return apkMetaFromBuffer(fs.readFileSync(apkPath));
  } catch (error) {
    return { packageName: '', versionCode: null, versionName: '', split: '' };
  }
}

/**
 * 读任意安装包（.apk / .apks / .apkm / .xapk）的元数据。
 * 分包格式按 base 优先的顺序逐个尝试，取第一个能读出包名的。
 */
function apkMetaFromFile(file) {
  const empty = { packageName: '', versionCode: null, versionName: '', split: '' };
  const ext = path.extname(file).toLowerCase();
  if (ext === '.apk') return apkMetaFromApk(file);

  let outer = null;
  try { outer = fs.readFileSync(file); } catch (error) { return empty; }

  const names = reader.listZipEntries(outer).filter((n) => /\.apk$/i.test(n));
  if (!names.length) return empty;
  names.sort((a, b) => {
    const score = (n) => (/base/i.test(n) ? 0 : /split/i.test(n) ? 2 : 1);
    return score(a) - score(b);
  });

  for (const name of names.slice(0, 6)) {
    const inner = reader.readZipEntry(outer, name);
    if (!inner) continue;
    const meta = apkMetaFromBuffer(inner);
    if (meta.packageName) return meta;
  }
  return empty;
}

module.exports = {
  isIntType,
  readManifestAttributes,
  metaFromAttributes,
  apkMetaFromBuffer,
  apkMetaFromApk,
  apkMetaFromFile
