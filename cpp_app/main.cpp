/**
 * ============================================================================
 * Lucid Icons Desktop - Native C++ GUI Client (Windows)
 * ============================================================================
 * Live in-memory streaming of icons from our Render Cloud CDN.
 * No files are downloaded or saved to disk. All PNGs and SVGs are decoded
 * directly from RAM and rendered with hardware-accelerated GDI+ anti-aliasing.
 *
 * Compile: g++ main.cpp -lgdiplus -lole32 -lwininet -lgdi32 -luser32 -mwindows
 * -o LucidIconsApp.exe
 * ============================================================================
 */

#ifndef UNICODE
#define UNICODE
#endif
#ifndef _UNICODE
#define _UNICODE
#endif

#include <chrono>
#include <gdiplus.h>
#include <map>
#include <mutex>
#include <sstream>
#include <string>
#include <thread>
#include <vector>
#include <windows.h>
#include <windowsx.h>
#include <wininet.h>

#pragma comment(lib, "gdiplus.lib")
#pragma comment(lib, "wininet.lib")
#pragma comment(lib, "ole32.lib")

using namespace Gdiplus;

// CDN Base URLs
// Primary: Your Vercel domain (Reverse-proxy to backend)
const std::string CDN_PRIMARY_URL =
    "https://lucid-git-main-prashantsaini9s-projects.vercel.app";
// Fallback: Direct Render Cloud CDN (Used if Vercel has Deployment
// Protection/Login active)
const std::string CDN_FALLBACK_URL = "";
const std::string CDN_BASE_URL = CDN_FALLBACK_URL;

// Structure representing an Icon Item in the UI
struct IconItem {
  std::string name;
  std::string label;
  std::string defaultColor;
  std::string category;
  RECT cardRect;
  Bitmap *pBitmap;
  bool isLoading;
};

// Global App State
struct AppState {
  HWND hWnd;
  std::vector<IconItem> icons;
  int selectedIndex;
  std::string activeColor;
  Bitmap *pActivePreviewBitmap;
  std::string activeSvgCode;
  bool isActiveLoading;
  std::string cdnStatusText;
  bool isCdnOnline;
  int latencyMs;
  std::mutex dataMutex;

  // Hover states
  int hoveredIndex;
  int hoveredColorIndex;
  bool hoveredCopySvg;
  bool hoveredCopyUrl;

  // Rectangles for UI elements
  RECT copySvgBtnRect;
  RECT copyUrlBtnRect;
  std::vector<RECT> colorBtnRects;
};

AppState g_app;

// Palette of colors for custom styling
struct ColorOption {
  std::string name;
  std::string hex;
  Color gdiColor;
};

const std::vector<ColorOption> PALETTE = {
    {"Rose", "ef4444", Color(255, 239, 68, 68)},
    {"Cyan", "06b6d4", Color(255, 6, 182, 212)},
    {"Emerald", "10b981", Color(255, 16, 185, 129)},
    {"Amber", "f59e0b", Color(255, 245, 158, 11)},
    {"Purple", "a855f7", Color(255, 168, 85, 247)},
    {"White", "ffffff", Color(255, 255, 255, 255)}};

// ============================================================================
// C++ libcurl (In-Memory RAM buffer - No file saved on disk!)
// ============================================================================
#if defined(USE_LIBCURL)
#include <curl/curl.h>

static size_t WriteCallback(void *contents, size_t size, size_t nmemb,
                            void *userp) {
  ((std::string *)userp)->append((char *)contents, size * nmemb);
  return size * nmemb;
}

std::string StreamAArrowDownToRAM_Curl() {
  CURL *curl = curl_easy_init();
  std::string ramBuffer;
  if (curl) {
    curl_easy_setopt(
        curl, CURLOPT_URL,
        "https://lucid-git-main-prashantsaini9s-projects.vercel.app/api/v1/"
        "icons/aarrow-down.svg?color=ffffff&size=48&strokeWidth=2");
    curl_easy_setopt(curl, CURLOPT_WRITEFUNCTION, WriteCallback);
    curl_easy_setopt(curl, CURLOPT_WRITEDATA, &ramBuffer);
    curl_easy_setopt(curl, CURLOPT_USERAGENT, "LucidIconClient/1.0");
    curl_easy_perform(curl);
    curl_easy_cleanup(curl);
  }
  return ramBuffer; // SVG is in RAM memory. Pass directly to your graphics
                    // engine!
}
#endif

// ----------------------------------------------------------------------------
// WinINet In-Memory HTTP Streaming
// ----------------------------------------------------------------------------
std::vector<uint8_t> StreamHttpBytes(const std::string &url);

// Stream aarrow-down icon directly to RAM buffer (Zero Disk I/O)
// Tries your Vercel URL first, falls back to direct Render CDN if Vercel has
// login protection
std::string StreamAArrowDownToRAM() {
  std::string vercelUrl =
      CDN_PRIMARY_URL +
      "/api/v1/icons/aarrow-down.svg?color=ffffff&size=48&strokeWidth=2";
  std::vector<uint8_t> bytes = StreamHttpBytes(vercelUrl);
  std::string content(bytes.begin(), bytes.end());

  // If Vercel returned clean SVG, use it!
  if (!content.empty() &&
      content.find("<!DOCTYPE html>") == std::string::npos &&
      (content.rfind("<svg", 0) == 0 ||
       content.find("<svg") != std::string::npos)) {
    return content;
  }

  // Fallback: If Vercel returned HTML login page, get valid SVG from Render CDN
  std::string fallbackUrl =
      CDN_FALLBACK_URL +
      "/api/v1/icons/aarrow-down.svg?color=ffffff&size=48&strokeWidth=2";
  std::vector<uint8_t> fallbackBytes = StreamHttpBytes(fallbackUrl);
  return std::string(fallbackBytes.begin(), fallbackBytes.end());
}

std::vector<uint8_t> StreamHttpBytes(const std::string &url) {
  std::vector<uint8_t> buffer;
  HINTERNET hInternet = InternetOpenA(
      "LucidIconCppDesktop/1.0", INTERNET_OPEN_TYPE_PRECONFIG, NULL, NULL, 0);
  if (!hInternet)
    return buffer;

  DWORD flags = INTERNET_FLAG_RELOAD | INTERNET_FLAG_NO_CACHE_WRITE |
                INTERNET_FLAG_SECURE | INTERNET_FLAG_KEEP_CONNECTION;
  HINTERNET hUrl = InternetOpenUrlA(hInternet, url.c_str(), NULL, 0, flags, 0);
  if (!hUrl) {
    // Fallback without HTTPS flag if needed
    hUrl = InternetOpenUrlA(hInternet, url.c_str(), NULL, 0,
                            INTERNET_FLAG_RELOAD | INTERNET_FLAG_NO_CACHE_WRITE,
                            0);
  }

  if (hUrl) {
    char chunk[8192];
    DWORD bytesRead = 0;
    while (InternetReadFile(hUrl, chunk, sizeof(chunk), &bytesRead) &&
           bytesRead > 0) {
      buffer.insert(buffer.end(), chunk, chunk + bytesRead);
    }
    InternetCloseHandle(hUrl);
  }
  InternetCloseHandle(hInternet);
  return buffer;
}

// Convert In-Memory PNG bytes to GDI+ Bitmap (ZERO DISK I/O)
Bitmap *CreateBitmapFromMemory(const std::vector<uint8_t> &bytes) {
  if (bytes.empty())
    return NULL;

  HGLOBAL hGlobal = GlobalAlloc(GMEM_MOVEABLE, bytes.size());
  if (!hGlobal)
    return NULL;

  void *pData = GlobalLock(hGlobal);
  if (!pData) {
    GlobalFree(hGlobal);
    return NULL;
  }

  memcpy(pData, bytes.data(), bytes.size());
  GlobalUnlock(hGlobal);

  IStream *pStream = NULL;
  if (CreateStreamOnHGlobal(hGlobal, TRUE, &pStream) != S_OK) {
    GlobalFree(hGlobal);
    return NULL;
  }

  Bitmap *pBmp = Bitmap::FromStream(pStream);
  pStream->Release(); // Releases stream, hGlobal will be freed automatically if
                      // configured
  return pBmp;
}

// Copy text to Windows Clipboard
void CopyToClipboard(HWND hWnd, const std::string &text) {
  if (!OpenClipboard(hWnd))
    return;
  EmptyClipboard();

  HGLOBAL hGlob = GlobalAlloc(GMEM_MOVEABLE, text.size() + 1);
  if (hGlob) {
    char *pBuf = (char *)GlobalLock(hGlob);
    memcpy(pBuf, text.c_str(), text.size() + 1);
    GlobalUnlock(hGlob);
    SetClipboardData(CF_TEXT, hGlob);
  }
  CloseClipboard();
}

// ----------------------------------------------------------------------------
// Background CDN Streaming Threads
// ----------------------------------------------------------------------------
void StreamIconAsync(int index, const std::string &name,
                     const std::string &colorHex) {
  std::string url = CDN_BASE_URL + "/api/v1/icons/" + name +
                    ".png?color=" + colorHex + "&size=128";
  std::vector<uint8_t> bytes = StreamHttpBytes(url);
  Bitmap *bmp = CreateBitmapFromMemory(bytes);

  {
    std::lock_guard<std::mutex> lock(g_app.dataMutex);
    if (index < (int)g_app.icons.size()) {
      if (g_app.icons[index].pBitmap) {
        delete g_app.icons[index].pBitmap;
      }
      g_app.icons[index].pBitmap = bmp;
      g_app.icons[index].isLoading = false;
    }
  }
  InvalidateRect(g_app.hWnd, NULL, FALSE);
}

void StreamActivePreviewAsync(const std::string &name,
                              const std::string &colorHex) {
  std::string pngUrl = CDN_BASE_URL + "/api/v1/icons/" + name +
                       ".png?color=" + colorHex + "&size=256";
  std::string svgUrl = CDN_BASE_URL + "/api/v1/icons/" + name +
                       ".svg?color=" + colorHex + "&size=48";

  std::vector<uint8_t> pngBytes = StreamHttpBytes(pngUrl);
  Bitmap *bmp = CreateBitmapFromMemory(pngBytes);

  std::string svgCode;
  if (name == "a-arrow-down" || name == "aarrow-down") {
    svgCode = StreamAArrowDownToRAM();
  } else {
    std::vector<uint8_t> svgBytes = StreamHttpBytes(svgUrl);
    svgCode =
        svgBytes.empty() ? "" : std::string(svgBytes.begin(), svgBytes.end());
  }

  {
    std::lock_guard<std::mutex> lock(g_app.dataMutex);
    if (g_app.pActivePreviewBitmap) {
      delete g_app.pActivePreviewBitmap;
    }
    g_app.pActivePreviewBitmap = bmp;
    g_app.activeSvgCode = svgCode;
    g_app.isActiveLoading = false;
  }
  InvalidateRect(g_app.hWnd, NULL, FALSE);
}

void PingCdnAsync() {
  auto start = std::chrono::high_resolution_clock::now();
  std::vector<uint8_t> bytes = StreamHttpBytes(CDN_BASE_URL + "/ping");
  auto elapsed = std::chrono::duration_cast<std::chrono::milliseconds>(
                     std::chrono::high_resolution_clock::now() - start)
                     .count();

  std::string str(bytes.begin(), bytes.end());
  {
    std::lock_guard<std::mutex> lock(g_app.dataMutex);
    if (str.find("pong") != std::string::npos) {
      g_app.isCdnOnline = true;
      g_app.latencyMs = (int)elapsed;
      g_app.cdnStatusText = "CDN Online (" + std::to_string(elapsed) + "ms)";
    } else {
      g_app.isCdnOnline = false;
      g_app.cdnStatusText = "Connecting...";
    }
  }
  InvalidateRect(g_app.hWnd, NULL, FALSE);
}

// ----------------------------------------------------------------------------
// GDI+ Modern UI Rendering
// ----------------------------------------------------------------------------
void DrawRoundedRect(Graphics &g, Pen &pen, Brush &brush, float x, float y,
                     float w, float h, float r) {
  GraphicsPath path;
  path.AddArc(x, y, r * 2, r * 2, 180, 90);
  path.AddArc(x + w - r * 2, y, r * 2, r * 2, 270, 90);
  path.AddArc(x + w - r * 2, y + h - r * 2, r * 2, r * 2, 0, 90);
  path.AddArc(x, y + h - r * 2, r * 2, r * 2, 90, 90);
  path.CloseFigure();

  g.FillPath(&brush, &path);
  g.DrawPath(&pen, &path);
}

void RenderScene(Graphics &g, int clientW, int clientH) {
  g.SetSmoothingMode(SmoothingModeAntiAlias);
  g.SetTextRenderingHint(TextRenderingHintClearTypeGridFit);

  // Background: Deep Zinc-950 (#09090b)
  SolidBrush bgBrush(Color(255, 9, 9, 11));
  g.FillRectangle(&bgBrush, 0, 0, clientW, clientH);

  FontFamily fontFam(L"Segoe UI");
  Font fontTitle(&fontFam, 14, FontStyleBold, UnitPixel);
  Font fontSubtitle(&fontFam, 11, FontStyleRegular, UnitPixel);
  Font fontCardTitle(&fontFam, 12, FontStyleBold, UnitPixel);
  Font fontSmall(&fontFam, 10, FontStyleRegular, UnitPixel);
  Font fontCode(&fontFam, 10, FontStyleRegular, UnitPixel);

  // 1. Top Header Bar
  SolidBrush headerBg(Color(255, 15, 15, 18));
  g.FillRectangle(&headerBg, 0, 0, clientW, 60);
  Pen headerBorder(Color(255, 39, 39, 42), 1.0f);
  g.DrawLine(&headerBorder, 0, 60, clientW, 60);

  // Logo & App Name
  SolidBrush logoBg(Color(255, 8, 47, 73));
  Pen logoPen(Color(255, 14, 116, 144), 1.0f);
  DrawRoundedRect(g, logoPen, logoBg, 20, 12, 36, 36, 8);

  SolidBrush logoTextBrush(Color(255, 56, 189, 248));
  StringFormat sfCenter;
  sfCenter.SetAlignment(StringAlignmentCenter);
  sfCenter.SetLineAlignment(StringAlignmentCenter);
  RectF logoRect(20, 12, 36, 36);
  g.DrawString(L"</>", -1, &fontTitle, logoRect, &sfCenter, &logoTextBrush);

  SolidBrush textWhite(Color(255, 244, 244, 245));
  g.DrawString(L"LUCID ICONS DESKTOP CLIENT", -1, &fontTitle, PointF(66, 14),
               &textWhite);

  SolidBrush textMuted(Color(255, 161, 161, 170));
  g.DrawString(L"Live Cloud CDN Streaming Demo • Zero Disk Storage", -1,
               &fontSubtitle, PointF(66, 33), &textMuted);

  // CDN Status Badge (Right side of header)
  float badgeW = 200;
  float badgeX = clientW - badgeW - 20;
  SolidBrush badgeBg(Color(255, 24, 24, 27));
  Pen badgeBorder(Color(255, 39, 39, 42), 1.0f);
  DrawRoundedRect(g, badgeBorder, badgeBg, badgeX, 15, badgeW, 30, 8);

  SolidBrush statusDot(g_app.isCdnOnline ? Color(255, 16, 185, 129)
                                         : Color(255, 245, 158, 11));
  g.FillEllipse(&statusDot, (float)(badgeX + 12), 25.0f, 8.0f, 8.0f);

  std::wstring wStatus(g_app.cdnStatusText.begin(), g_app.cdnStatusText.end());
  RectF statusTextRect(badgeX + 26, 15, badgeW - 30, 30);
  g.DrawString(wStatus.c_str(), -1, &fontSmall, statusTextRect, &sfCenter,
               &textWhite);

  // Layout Split: Grid (Left) vs Inspector (Right)
  int inspectorW = 340;
  int gridW = clientW - inspectorW - 40;
  int contentTop = 75;

  // 2. Icon Grid Cards
  int cols = 4;
  int cardGap = 12;
  int cardW = (gridW - (cols - 1) * cardGap) / cols;
  int cardH = 110;

  for (int i = 0; i < (int)g_app.icons.size(); ++i) {
    int row = i / cols;
    int col = i % cols;
    int x = 20 + col * (cardW + cardGap);
    int y = contentTop + row * (cardH + cardGap);

    // Update card rect for hit-testing
    g_app.icons[i].cardRect = {x, y, x + cardW, y + cardH};

    bool isSelected = (i == g_app.selectedIndex);
    bool isHovered = (i == g_app.hoveredIndex);

    Color cardBgColor = isSelected ? Color(255, 24, 24, 27)
                                   : (isHovered ? Color(255, 20, 20, 23)
                                                : Color(255, 15, 15, 18));
    Color cardBorderColor = isSelected ? Color(255, 6, 182, 212)
                                       : (isHovered ? Color(255, 63, 63, 70)
                                                    : Color(255, 39, 39, 42));
    float borderWidth = isSelected ? 2.0f : 1.0f;

    SolidBrush cardBrush(cardBgColor);
    Pen cardPen(cardBorderColor, borderWidth);
    DrawRoundedRect(g, cardPen, cardBrush, (float)x, (float)y, (float)cardW,
                    (float)cardH, 10);

    // Draw In-Memory Decoded PNG Icon
    if (g_app.icons[i].pBitmap) {
      int iconDrawSize = 44;
      int iconX = x + (cardW - iconDrawSize) / 2;
      int iconY = y + 15;
      g.DrawImage(g_app.icons[i].pBitmap, iconX, iconY, iconDrawSize,
                  iconDrawSize);
    } else {
      // Loading placeholder
      SolidBrush loadBrush(Color(255, 39, 39, 42));
      g.FillEllipse(&loadBrush, (float)(x + cardW / 2 - 12), (float)(y + 25),
                    24.0f, 24.0f);
    }

    // Label
    std::wstring wLabel(g_app.icons[i].label.begin(),
                        g_app.icons[i].label.end());
    RectF labelRect((float)x, (float)(y + 70), (float)cardW, 20.0f);
    SolidBrush labelBrush(isSelected ? Color(255, 255, 255, 255)
                                     : Color(255, 212, 212, 216));
    g.DrawString(wLabel.c_str(), -1, &fontCardTitle, labelRect, &sfCenter,
                 &labelBrush);

    // Category Tag
    std::wstring wCat(g_app.icons[i].category.begin(),
                      g_app.icons[i].category.end());
    RectF catRect((float)x, (float)(y + 88), (float)cardW, 16.0f);
    SolidBrush catBrush(Color(255, 113, 113, 122));
    g.DrawString(wCat.c_str(), -1, &fontSmall, catRect, &sfCenter, &catBrush);
  }

  // 3. Right Inspector Panel
  float inspX = (float)(clientW - inspectorW - 20);
  float inspY = (float)contentTop;
  float inspH = (float)(clientH - contentTop - 20);

  SolidBrush inspBrush(Color(255, 15, 15, 18));
  Pen inspPen(Color(255, 39, 39, 42), 1.0f);
  DrawRoundedRect(g, inspPen, inspBrush, inspX, inspY, (float)inspectorW, inspH,
                  12);

  if (g_app.selectedIndex >= 0 &&
      g_app.selectedIndex < (int)g_app.icons.size()) {
    const IconItem &cur = g_app.icons[g_app.selectedIndex];

    // Inspector Header
    g.DrawString(L"ICON INSPECTOR", -1, &fontSubtitle,
                 PointF(inspX + 20, inspY + 18), &textMuted);

    std::wstring wActiveName(cur.name.begin(), cur.name.end());
    g.DrawString(wActiveName.c_str(), -1, &fontTitle,
                 PointF(inspX + 20, inspY + 36), &textWhite);

    // Large Preview Well
    float wellSize = 160;
    float wellX = inspX + (inspectorW - wellSize) / 2;
    float wellY = inspY + 70;
    SolidBrush wellBrush(Color(255, 9, 9, 11));
    Pen wellPen(Color(255, 24, 24, 27), 1.0f);
    DrawRoundedRect(g, wellPen, wellBrush, wellX, wellY, wellSize, wellSize,
                    12);

    if (g_app.pActivePreviewBitmap) {
      int drawSize = 100;
      g.DrawImage(g_app.pActivePreviewBitmap,
                  (int)(wellX + (wellSize - drawSize) / 2),
                  (int)(wellY + (wellSize - drawSize) / 2), drawSize, drawSize);
    }

    // Color Customizer Palette
    float colorSecY = wellY + wellSize + 15;
    g.DrawString(L"Live Color Customization:", -1, &fontSmall,
                 PointF(inspX + 20, colorSecY), &textMuted);

    g_app.colorBtnRects.clear();
    float palX = inspX + 20;
    float palY = colorSecY + 20;
    float btnSize = 28;
    float btnGap = 8;

    for (int c = 0; c < (int)PALETTE.size(); ++c) {
      float bx = palX + c * (btnSize + btnGap);
      SolidBrush dotBrush(PALETTE[c].gdiColor);
      bool isColorSelected = (PALETTE[c].hex == g_app.activeColor);
      Pen dotPen(isColorSelected ? Color(255, 255, 255, 255)
                                 : Color(255, 63, 63, 70),
                 isColorSelected ? 2.0f : 1.0f);

      g.FillEllipse(&dotBrush, bx, palY, btnSize, btnSize);
      g.DrawEllipse(&dotPen, bx, palY, btnSize, btnSize);

      g_app.colorBtnRects.push_back(
          {(int)bx, (int)palY, (int)(bx + btnSize), (int)(palY + btnSize)});
    }

    // Live CDN URL Box
    float urlBoxY = palY + btnSize + 15;
    g.DrawString(L"Live CDN Endpoint:", -1, &fontSmall,
                 PointF(inspX + 20, urlBoxY), &textMuted);

    std::string currentUrl = CDN_BASE_URL + "/api/v1/icons/" + cur.name +
                             ".svg?color=" + g_app.activeColor;
    std::wstring wUrl(currentUrl.begin(), currentUrl.end());

    SolidBrush urlBg(Color(255, 9, 9, 11));
    Pen urlBorder(Color(255, 39, 39, 42), 1.0f);
    DrawRoundedRect(g, urlBorder, urlBg, inspX + 20, urlBoxY + 18,
                    (float)(inspectorW - 40), 28, 6);

    RectF urlTextRect(inspX + 26, urlBoxY + 18, (float)(inspectorW - 52), 28);
    SolidBrush urlTextBrush(Color(255, 56, 189, 248));
    StringFormat sfLeft;
    sfLeft.SetLineAlignment(StringAlignmentCenter);
    g.DrawString(wUrl.c_str(), -1, &fontSmall, urlTextRect, &sfLeft,
                 &urlTextBrush);

    // Action Buttons: Copy SVG & Copy URL
    float btnY = urlBoxY + 56;
    float btnW = (inspectorW - 40 - 10) / 2;
    float btnH = 34;

    // Button 1: Copy SVG
    SolidBrush b1Bg(g_app.hoveredCopySvg ? Color(255, 39, 39, 42)
                                         : Color(255, 24, 24, 27));
    Pen b1Border(Color(255, 63, 63, 70), 1.0f);
    DrawRoundedRect(g, b1Border, b1Bg, inspX + 20, btnY, btnW, btnH, 8);
    RectF b1Rect(inspX + 20, btnY, btnW, btnH);
    g.DrawString(L"Copy SVG", -1, &fontCardTitle, b1Rect, &sfCenter,
                 &textWhite);
    g_app.copySvgBtnRect = {(int)(inspX + 20), (int)btnY,
                            (int)(inspX + 20 + btnW), (int)(btnY + btnH)};

    // Button 2: Copy CDN URL
    SolidBrush b2Bg(g_app.hoveredCopyUrl ? Color(255, 6, 182, 212)
                                         : Color(255, 8, 145, 178));
    Pen b2Border(Color(255, 34, 211, 238), 1.0f);
    DrawRoundedRect(g, b2Border, b2Bg, inspX + 20 + btnW + 10, btnY, btnW, btnH,
                    8);
    RectF b2Rect(inspX + 20 + btnW + 10, btnY, btnW, btnH);
    SolidBrush b2Text(Color(255, 255, 255, 255));
    g.DrawString(L"Copy CDN URL", -1, &fontCardTitle, b2Rect, &sfCenter,
                 &b2Text);
    g_app.copyUrlBtnRect = {(int)(inspX + 20 + btnW + 10), (int)btnY,
                            (int)(inspX + 20 + btnW + 10 + btnW),
                            (int)(btnY + btnH)};

    // SVG Code Preview Well
    float codeY = btnY + btnH + 15;
    g.DrawString(L"In-Memory Vector Stream:", -1, &fontSmall,
                 PointF(inspX + 20, codeY), &textMuted);

    float codeBoxH = inspH - (codeY + 18 - inspY) - 15;
    if (codeBoxH > 30) {
      SolidBrush codeBg(Color(255, 9, 9, 11));
      Pen codeBorder(Color(255, 24, 24, 27), 1.0f);
      DrawRoundedRect(g, codeBorder, codeBg, inspX + 20, codeY + 18,
                      (float)(inspectorW - 40), codeBoxH, 6);

      std::wstring wCode(g_app.activeSvgCode.begin(),
                         g_app.activeSvgCode.end());
      RectF codeRect(inspX + 26, codeY + 22, (float)(inspectorW - 52),
                     codeBoxH - 8);
      SolidBrush codeTextBrush(Color(255, 161, 161, 170));
      StringFormat sfCode;
      sfCode.SetTrimming(StringTrimmingWord);
      g.DrawString(wCode.c_str(), -1, &fontCode, codeRect, &sfCode,
                   &codeTextBrush);
    }
  }
}

// ----------------------------------------------------------------------------
// Window Procedure & Event Loop
// ----------------------------------------------------------------------------
LRESULT CALLBACK WndProc(HWND hWnd, UINT message, WPARAM wParam,
                         LPARAM lParam) {
  switch (message) {
  case WM_CREATE: {
    g_app.hWnd = hWnd;
    // Ping CDN on startup
    std::thread(PingCdnAsync).detach();

    // Stream initial grid icons
    for (int i = 0; i < (int)g_app.icons.size(); ++i) {
      std::thread(StreamIconAsync, i, g_app.icons[i].name,
                  g_app.icons[i].defaultColor)
          .detach();
    }

    // Stream active preview
    if (!g_app.icons.empty()) {
      std::thread(StreamActivePreviewAsync, g_app.icons[0].name,
                  g_app.activeColor)
          .detach();
    }
    break;
  }

  case WM_MOUSEMOVE: {
    int mx = GET_X_LPARAM(lParam);
    int my = GET_Y_LPARAM(lParam);

    int prevHovered = g_app.hoveredIndex;
    g_app.hoveredIndex = -1;
    for (int i = 0; i < (int)g_app.icons.size(); ++i) {
      POINT pt = {mx, my};
      if (PtInRect(&g_app.icons[i].cardRect, pt)) {
        g_app.hoveredIndex = i;
        break;
      }
    }

    POINT pt = {mx, my};
    g_app.hoveredCopySvg = PtInRect(&g_app.copySvgBtnRect, pt);
    g_app.hoveredCopyUrl = PtInRect(&g_app.copyUrlBtnRect, pt);

    if (prevHovered != g_app.hoveredIndex) {
      InvalidateRect(hWnd, NULL, FALSE);
    }
    break;
  }

  case WM_LBUTTONDOWN: {
    int mx = GET_X_LPARAM(lParam);
    int my = GET_Y_LPARAM(lParam);
    POINT pt = {mx, my};

    // 1. Check icon card click
    for (int i = 0; i < (int)g_app.icons.size(); ++i) {
      if (PtInRect(&g_app.icons[i].cardRect, pt)) {
        g_app.selectedIndex = i;
        std::thread(StreamActivePreviewAsync, g_app.icons[i].name,
                    g_app.activeColor)
            .detach();
        InvalidateRect(hWnd, NULL, FALSE);
        return 0;
      }
    }

    // 2. Check palette color click
    for (int c = 0; c < (int)g_app.colorBtnRects.size(); ++c) {
      if (PtInRect(&g_app.colorBtnRects[c], pt)) {
        g_app.activeColor = PALETTE[c].hex;
        if (g_app.selectedIndex >= 0 &&
            g_app.selectedIndex < (int)g_app.icons.size()) {
          std::thread(StreamActivePreviewAsync,
                      g_app.icons[g_app.selectedIndex].name, g_app.activeColor)
              .detach();
        }
        InvalidateRect(hWnd, NULL, FALSE);
        return 0;
      }
    }

    // 3. Check Copy SVG click
    if (PtInRect(&g_app.copySvgBtnRect, pt)) {
      CopyToClipboard(hWnd, g_app.activeSvgCode);
      MessageBoxA(hWnd, "Raw SVG markup copied to Windows clipboard!",
                  "Success", MB_OK | MB_ICONINFORMATION);
      return 0;
    }

    // 4. Check Copy URL click
    if (PtInRect(&g_app.copyUrlBtnRect, pt)) {
      if (g_app.selectedIndex >= 0 &&
          g_app.selectedIndex < (int)g_app.icons.size()) {
        std::string url = CDN_BASE_URL + "/api/v1/icons/" +
                          g_app.icons[g_app.selectedIndex].name +
                          ".svg?color=" + g_app.activeColor;
        CopyToClipboard(hWnd, url);
        MessageBoxA(hWnd, "Live CDN URL copied to Windows clipboard!",
                    "Success", MB_OK | MB_ICONINFORMATION);
      }
      return 0;
    }
    break;
  }

  case WM_PAINT: {
    PAINTSTRUCT ps;
    HDC hdc = BeginPaint(hWnd, &ps);

    RECT cr;
    GetClientRect(hWnd, &cr);
    int w = cr.right - cr.left;
    int h = cr.bottom - cr.top;

    // Double-buffer offscreen bitmap for 100% flicker-free render
    HDC memDC = CreateCompatibleDC(hdc);
    HBITMAP memBitmap = CreateCompatibleBitmap(hdc, w, h);
    HGDIOBJ oldBitmap = SelectObject(memDC, memBitmap);

    {
      Graphics g(memDC);
      RenderScene(g, w, h);
    }

    BitBlt(hdc, 0, 0, w, h, memDC, 0, 0, SRCCOPY);

    SelectObject(memDC, oldBitmap);
    DeleteObject(memBitmap);
    DeleteDC(memDC);

    EndPaint(hWnd, &ps);
    break;
  }

  case WM_ERASEBKGND:
    return 1; // Prevent flicker

  case WM_DESTROY:
    PostQuitMessage(0);
    break;

  default:
    return DefWindowProc(hWnd, message, wParam, lParam);
  }
  return 0;
}

// ----------------------------------------------------------------------------
// WinMain Entry Point
// ----------------------------------------------------------------------------
int WINAPI WinMain(HINSTANCE hInstance, HINSTANCE hPrevInstance,
                   LPSTR lpCmdLine, int nCmdShow) {
  // 1. Initialize GDI+
  GdiplusStartupInput gdiplusStartupInput;
  ULONG_PTR gdiplusToken;
  GdiplusStartup(&gdiplusToken, &gdiplusStartupInput, NULL);

  // 2. Initialize App Data
  g_app.selectedIndex = 0;
  g_app.activeColor = "ef4444"; // Default red
  g_app.hoveredIndex = -1;
  g_app.cdnStatusText = "Connecting to CDN...";
  g_app.isCdnOnline = false;
  g_app.latencyMs = 0;
  g_app.pActivePreviewBitmap = NULL;

  // Gallery of showcase Lucide icons including a-arrow-down
  g_app.icons = {
      {"a-arrow-down", "A-Arrow-Down", "38bdf8", "Typography", {}, NULL, true},
      {"heart", "Heart", "ef4444", "Symbols", {}, NULL, true},
      {"camera", "Camera", "06b6d4", "Media", {}, NULL, true},
      {"shield", "Shield", "10b981", "Interface", {}, NULL, true},
      {"sparkles", "Sparkles", "f59e0b", "Symbols", {}, NULL, true},
      {"bell", "Bell", "a855f7", "Interface", {}, NULL, true},
      {"settings", "Settings", "ffffff", "Dev & System", {}, NULL, true},
      {"code", "Code", "38bdf8", "Dev & System", {}, NULL, true},
      {"cloud", "Cloud", "60a5fa", "Dev & System", {}, NULL, true},
      {"terminal", "Terminal", "4ade80", "Dev & System", {}, NULL, true},
      {"zap", "Zap", "facc15", "Symbols", {}, NULL, true},
      {"folder", "Folder", "2dd4bf", "Interface", {}, NULL, true}};

  // 3. Register Window Class
  WNDCLASSEX wcex = {sizeof(WNDCLASSEX)};
  wcex.style = CS_HREDRAW | CS_VREDRAW;
  wcex.lpfnWndProc = WndProc;
  wcex.hInstance = hInstance;
  wcex.hCursor = LoadCursor(NULL, IDC_ARROW);
  wcex.hbrBackground = (HBRUSH)GetStockObject(BLACK_BRUSH);
  wcex.lpszClassName = L"LucidIconsDesktopApp";

  RegisterClassEx(&wcex);

  // 4. Create Window centered on screen
  int winW = 1040;
  int winH = 680;
  int posX = (GetSystemMetrics(SM_CXSCREEN) - winW) / 2;
  int posY = (GetSystemMetrics(SM_CYSCREEN) - winH) / 2;

  HWND hWnd = CreateWindowEx(
      0, L"LucidIconsDesktopApp", L"Lucid Icons — Native C++ Live CDN Client",
      WS_OVERLAPPED | WS_CAPTION | WS_SYSMENU | WS_MINIMIZEBOX, posX, posY,
      winW, winH, NULL, NULL, hInstance, NULL);

  if (!hWnd) {
    GdiplusShutdown(gdiplusToken);
    return 1;
  }

  ShowWindow(hWnd, nCmdShow);
  UpdateWindow(hWnd);

  // 5. Message Loop
  MSG msg;
  while (GetMessage(&msg, NULL, 0, 0)) {
    TranslateMessage(&msg);
    DispatchMessage(&msg);
  }

  // Cleanup GDI+ Bitmaps
  for (auto &item : g_app.icons) {
    if (item.pBitmap)
      delete item.pBitmap;
  }
  if (g_app.pActivePreviewBitmap)
    delete g_app.pActivePreviewBitmap;

  GdiplusShutdown(gdiplusToken);
  return (int)msg.wParam;
}
