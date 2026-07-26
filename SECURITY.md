# Security Policy / 安全策略

Security fixes target the latest `main` revision. / 安全修复面向 `main` 最新版本。

Use GitHub private vulnerability reporting when available. Otherwise, request a secure contact channel in a minimal public issue without publishing exploit details or sensitive images. / 请优先使用 GitHub 私密漏洞报告；若不可用，请创建不含漏洞细节或敏感图像的最小公开 Issue，请求安全联系方式。

Include the revision, OS, Qt/OpenCV versions, file format, reproduction steps, and impact. Use a non-sensitive test image whenever possible. / 请提供版本、操作系统、Qt/OpenCV 版本、文件格式、复现步骤与影响，并尽量使用不敏感的测试图像。

Image files are untrusted input. Keep Qt and OpenCV patched, avoid processing confidential images on untrusted builds, and do not attach private source images to public reports. / 图像文件属于不可信输入。请及时更新 Qt 与 OpenCV，不要使用不可信构建处理机密图片，也不要把私密原图上传到公开报告。
