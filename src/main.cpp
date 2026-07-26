#include "main_window.h"
#include <QApplication>

int main(int argc, char *argv[]) {
    QApplication a(argc, argv);
    QApplication::setApplicationName("Image Filter");
    QApplication::setApplicationVersion("1.0.0");
    QApplication::setOrganizationName("dongtingshuo");
    MainWindow w;
    w.show();
    return a.exec();
}
