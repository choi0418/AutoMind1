/**
 * AutoMind Service Worker Script
 * 오프라인 구동 및 브라우저 캐시 관리
 */

const CACHE_NAME = 'automind-v1';
const FILES_TO_CACHE = [
  './index.html',
  './manifest.json'
];

// 서비스 워커 설치 시 핵심 파일 캐싱
self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(FILES_TO_CACHE);
    })
  );
  self.skipWaiting();
});

// 이전 서비스 워커 캐시 정리 및 신규 활성화
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keyList) => {
      return Promise.all(
        keyList.map((key) => {
          if (key !== CACHE_NAME) {
            return caches.delete(key);
          }
        })
      );
    })
  );
  self.clients.claim();
});

// 네트워크 요청 가로채기 (오프라인 캐시 제공)
self.addEventListener('fetch', (e) => {
  // 구글 Apps Script 연동 API 요청은 캐시하지 않고 항상 네트워크 실시간 통신
  if (e.request.url.includes('script.google.com')) {
    return;
  }
  
  e.respondWith(
    caches.match(e.request).then((response) => {
      return response || fetch(e.request);
    })
  );
});