---
title: Image Filter Studio
emoji: 🎨
colorFrom: blue
colorTo: indigo
sdk: static
app_file: index.html
pinned: false
license: mit
short_description: Live image filters with side-by-side preview
---

# Image Filter Studio

A planned browser-based companion to the [Qt + OpenCV Image Filter project](https://github.com/dongtingshuo/image-filter-qt). The browser edition is a separate implementation intended for image preview, parameter adjustment, and export without a GPU backend.

## Filter modes

Original, grayscale, invert, Gaussian blur, emboss, and cartoon modes.

## Scope and limitations

The original desktop application uses Qt Widgets and OpenCV. The browser implementation must be validated independently; its pixel-level output need not exactly match the desktop implementation, particularly in cartoon mode. This card describes the intended companion, not an assertion that the public demo is deployed or functioning. Deployment is gated until the reviewed static application and license files are available and tested.

## 项目简介

本项目是 Qt + OpenCV 图像滤镜桌面工具的浏览器版配套演示，计划支持原图、灰度、反色、高斯模糊、浮雕和卡通等模式。浏览器实现与原生 OpenCV 的具体数值结果可能存在差异，尤其是卡通模式。在通过发布验证前，不代表在线演示已经可用。

## Source and license

Original project: [Image Filter with Qt and OpenCV](https://github.com/dongtingshuo/image-filter-qt). MIT license; see the source project's LICENSE and asset provenance records.
