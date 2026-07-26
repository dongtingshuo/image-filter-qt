QT       += core gui
TARGET = image_filter
TEMPLATE = app

greaterThan(QT_MAJOR_VERSION, 4): QT += widgets

CONFIG += c++17

# You can make your code fail to compile if it uses deprecated APIs.
# In order to do so, uncomment the following line.
#DEFINES += QT_DISABLE_DEPRECATED_BEFORE=0x060000    # disables all the APIs deprecated before Qt 6.0.0

INCLUDEPATH += $$PWD/include

SOURCES += \
    src/main.cpp \
    src/main_window.cpp

HEADERS += \
    include/main_window.h

FORMS += \
    ui/main_window.ui

# Default rules for deployment.
qnx: target.path = /tmp/$${TARGET}/bin
else: unix:!android: target.path = /opt/$${TARGET}/bin
!isEmpty(target.path): INSTALLS += target

# Prefer CMake for a portable build. The qmake path uses pkg-config on Unix.
unix {
    CONFIG += link_pkgconfig
    PKGCONFIG += opencv4
}

win32 {
    OPENCV_DIR = $$(OPENCV_DIR)
    OPENCV_WORLD_VERSION = $$(OPENCV_WORLD_VERSION)
    isEmpty(OPENCV_DIR): error("Set OPENCV_DIR to an OpenCV MinGW installation")
    isEmpty(OPENCV_WORLD_VERSION): error("Set OPENCV_WORLD_VERSION, for example 4110")

    INCLUDEPATH += "$${OPENCV_DIR}/include"
    LIBS += -L"$${OPENCV_DIR}/x64/mingw/lib"
    LIBS += -lopencv_world$${OPENCV_WORLD_VERSION}
}
