# Image Filter with Qt and OpenCV / Qt + OpenCV 图像滤镜

[![CI](https://github.com/dongtingshuo/image-filter-qt/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/dongtingshuo/image-filter-qt/actions/workflows/ci.yml)
[![Docs](https://github.com/dongtingshuo/image-filter-qt/actions/workflows/docs.yml/badge.svg?branch=main)](https://github.com/dongtingshuo/image-filter-qt/actions/workflows/docs.yml)
[![CD HF Space](https://img.shields.io/github/actions/workflow/status/dongtingshuo/image-filter-qt/publish-hf-space.yml?branch=main&event=push&label=CD%20HF%20Space)](https://github.com/dongtingshuo/image-filter-qt/actions/workflows/publish-hf-space.yml)
[![Language: C++17](https://img.shields.io/badge/language-C%2B%2B17-315b4a.svg)](CMakeLists.txt)
[![License: MIT](https://img.shields.io/badge/license-MIT-315b4a.svg)](LICENSE)
[![Framework: Qt](https://img.shields.io/badge/framework-Qt-41CD52.svg)](CMakeLists.txt)
[![Library: OpenCV](https://img.shields.io/badge/library-OpenCV-5C3EE8.svg)](CMakeLists.txt)
[![Image Filter Studio](https://img.shields.io/badge/Hugging%20Face-Image%20Filter%20Studio-FFD21E?logo=huggingface&logoColor=black)](https://huggingface.co/spaces/TingshuoDong/image-filter-studio)
[![CMake build](https://img.shields.io/badge/CMake-build-064F8C?logo=cmake&logoColor=white)](CMakeLists.txt)

[![Desktop](https://img.shields.io/badge/Desktop-Qt%20Widgets-41CD52?style=flat)](CMakeLists.txt)
[![CI runner](https://img.shields.io/badge/CI%20runner-Linux-334155?style=flat)](.github/workflows/ci.yml)
[![Smoke test](https://img.shields.io/badge/Smoke%20test-Headless%20Qt-334155?style=flat)](.github/workflows/ci.yml)
[![Build](https://img.shields.io/badge/Build-Ninja-334155?style=flat)](.github/workflows/ci.yml)
[![Web demo](https://img.shields.io/badge/Web%20demo-Canvas%20%2F%20JavaScript-F7DF1E?style=flat)](https://huggingface.co/spaces/TingshuoDong/image-filter-studio)
![Export](https://img.shields.io/badge/Export-PNG%20%2F%20JPEG-334155?style=flat)

HF CD publishes the [public static Space](https://huggingface.co/spaces/TingshuoDong/image-filter-studio) and verifies the uploaded files by a fresh download. / HF CD 自动发布公开静态演示并回下载校验。

[English](#english) | [中文](#中文)

A compact C++17 desktop application for side-by-side image-filter preview and export, built with Qt Widgets and OpenCV.

基于 C++17、Qt Widgets 与 OpenCV 的桌面图像滤镜应用，支持原图与处理结果并排预览和导出。

![Image Filter application showing the original garden image beside the cartoon-filter result](assets/example.png)

## English

### Features

- Original, grayscale, invert, Gaussian blur, emboss, and cartoon modes.
- Live intensity adjustment for parameterized filters.
- Aspect-ratio-preserving source and output previews.
- Unicode-safe image paths on macOS, Linux, and Windows.
- PNG and JPEG export with explicit success/failure feedback.

### Requirements

- CMake 3.16 or newer
- C++17 compiler
- Qt 5.15+ or Qt 6 with Widgets
- OpenCV 4.x (`core`, `imgcodecs`, and `imgproc`)

### Build with CMake (recommended)

```bash
cmake -S . -B build
cmake --build build --parallel
```

Run `build/image_filter.app/Contents/MacOS/image_filter` on macOS, `build/image_filter` on Linux, or `build\image_filter.exe` on Windows. If Qt or OpenCV is outside the default search path, pass its prefix through `CMAKE_PREFIX_PATH`.

### Build with qmake

Unix builds use `pkg-config` to locate `opencv4`:

```bash
qmake image-filter.pro
make -j4
```

For MinGW, set `OPENCV_DIR` and the digits used by the OpenCV world library before running qmake:

```powershell
$env:OPENCV_DIR = "D:\path\to\opencv"
$env:OPENCV_WORLD_VERSION = "4110"
qmake image-filter.pro
mingw32-make
```

The `.ui` file is a retained Designer prototype; the current interface is created programmatically in `src/main_window.cpp`.

## 中文

### 功能

- 原图、灰度、反色、高斯模糊、浮雕和卡通滤镜。
- 对参数化滤镜实时调节强度。
- 原图与结果按宽高比自适应预览。
- 在 macOS、Linux 和 Windows 上安全处理 Unicode 文件路径。
- 导出 PNG/JPEG，并明确提示成功或失败。

### 环境与构建

- CMake 3.16 或更高版本
- 支持 C++17 的编译器
- Qt 5.15+ 或 Qt 6（Widgets）
- OpenCV 4.x（`core`、`imgcodecs`、`imgproc`）

```bash
cmake -S . -B build
cmake --build build --parallel
```

若 Qt 或 OpenCV 不在默认搜索路径中，请通过 `CMAKE_PREFIX_PATH` 传入安装前缀。qmake 构建方式和 MinGW 环境变量示例见上方英文部分。

### 项目结构

```text
include/          主窗口声明
src/              程序入口与界面/滤镜实现
ui/               保留的 Qt Designer 原型
assets/           原创测试图与真实界面截图
CMakeLists.txt    推荐的跨平台构建入口
image-filter.pro  兼容 qmake 的构建入口
```

## License / 许可

MIT. See [LICENSE](LICENSE). The sample image is original synthetic media
created for this repository; its prompt and screenshot provenance are recorded
in [ASSETS.md](ASSETS.md). / 本项目采用 MIT 许可。示例图为本仓库原创合成媒体，
提示词与真实截图来源记录见 [ASSETS.md](ASSETS.md)。

## Hugging Face publishing / 自动发布

See [Publishing guide / 发布说明](HF-PUBLISH.md) for the reviewed artifact and demo publication workflow.

[Documentation source / 文档统一来源](docs/DOCUMENTATION_SOURCE.md)
