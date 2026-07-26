cmake_minimum_required(VERSION 3.16)

project(ImageFilterQt VERSION 1.0.0 LANGUAGES CXX)

set(CMAKE_AUTOMOC ON)
set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_CXX_EXTENSIONS OFF)

find_package(QT NAMES Qt6 Qt5 REQUIRED COMPONENTS Widgets)
find_package(Qt${QT_VERSION_MAJOR} REQUIRED COMPONENTS Widgets)
find_package(OpenCV 4 REQUIRED COMPONENTS core imgcodecs imgproc)

if(QT_VERSION_MAJOR GREATER_EQUAL 6)
    qt_add_executable(image_filter
        MANUAL_FINALIZATION
        src/main.cpp
        src/main_window.cpp
        include/main_window.h
    )
else()
    add_executable(image_filter
        src/main.cpp
        src/main_window.cpp
        include/main_window.h
    )
endif()

target_include_directories(image_filter PRIVATE include)
target_link_libraries(image_filter PRIVATE
    Qt${QT_VERSION_MAJOR}::Widgets
    ${OpenCV_LIBS}
)

if(MSVC)
    target_compile_options(image_filter PRIVATE /W4 /permissive-)
else()
    target_compile_options(image_filter PRIVATE -Wall -Wextra -Wpedantic)
endif()

set_target_properties(image_filter PROPERTIES
    MACOSX_BUNDLE TRUE
    MACOSX_BUNDLE_GUI_IDENTIFIER io.github.dongtingshuo.image-filter-qt
    MACOSX_BUNDLE_BUNDLE_VERSION ${PROJECT_VERSION}
    MACOSX_BUNDLE_SHORT_VERSION_STRING ${PROJECT_VERSION}
    WIN32_EXECUTABLE TRUE
)

include(GNUInstallDirs)
install(TARGETS image_filter
    BUNDLE DESTINATION .
    RUNTIME DESTINATION ${CMAKE_INSTALL_BINDIR}
)

if(QT_VERSION_MAJOR EQUAL 6)
    qt_finalize_executable(image_filter)
endif()
