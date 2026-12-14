/**
 * Landing Gate
 * 랜딩페이지를 켠 숙소는 index.html 로 들어온 방문자를 landing.html 로 보낸다.
 * index.html <head> 에서 동기로 불러, 판단이 끝나기 전에 홈 화면이 잠깐 보이지 않게 한다.
 *
 * 랜딩을 건너뛰는 경우 (쿼리 파라미터 없이 referrer 로 가른다)
 *   - 어드민 미리보기 iframe
 *   - 같은 사이트 안에서 넘어온 경우 (헤더 로고·메뉴, 랜딩의 자기 숙소 카드)
 *   - 랜딩 카드에 등록된 연결 숙소 도메인에서 넘어온 경우
 */
(function () {
    'use strict';

    if (window.top !== window.self) return;

    let referrer = null;
    try {
        referrer = document.referrer ? new URL(document.referrer) : null;
    } catch (error) {
        referrer = null;
    }
    if (referrer && referrer.origin === window.location.origin) return;

    const root = document.documentElement;
    const style = document.createElement('style');
    style.textContent = 'html.landing-checking body { visibility: hidden; }';
    document.head.appendChild(style);
    root.classList.add('landing-checking');

    const reveal = () => root.classList.remove('landing-checking');
    const timer = setTimeout(reveal, 3000); // 네트워크가 느려도 홈이 계속 비어 있지 않게 한다

    const normalizeHost = (host) => String(host || '').toLowerCase().replace(/^www\./, '');

    // 크로스 도메인 referrer 는 origin 만 오므로 호스트로만 비교한다 (www. 유무 무시)
    function isFromLinkedProperty(section) {
        if (!referrer) return false;
        const cards = Array.isArray(section.about) ? section.about : [];
        return cards.some((card) => {
            const domain = typeof card?.domain === 'string' ? card.domain.trim() : '';
            if (!domain) return false;
            try {
                const url = new URL(/^https?:\/\//i.test(domain) ? domain : `https://${domain}`);
                return normalizeHost(url.host) === normalizeHost(referrer.host);
            } catch (error) {
                return false;
            }
        });
    }

    fetch(`./standard-template-data.json?t=${Date.now()}`)
        .then((response) => response.json())
        .then((data) => {
            const section = data?.homepage?.customFields?.pages?.landing?.sections?.[0];
            if (section?.enabled === true && !isFromLinkedProperty(section)) {
                clearTimeout(timer); // 떠나는 중에는 홈을 드러내지 않는다
                window.location.replace('landing.html');
                return;
            }
            reveal();
        })
        .catch(reveal);
})();
