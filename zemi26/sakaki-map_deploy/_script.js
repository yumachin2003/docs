document.addEventListener('DOMContentLoaded', function() {
    function initScrollGalleries() {
        const galleries = document.querySelectorAll('.scroll-gallery');
        galleries.forEach(function(gallery) {
            const scrollContainer = gallery.querySelector('p');
            if (!scrollContainer) return;
            if (gallery.querySelector('.gallery-btn-prev')) return;

            const prevBtn = document.createElement('button');
            prevBtn.className = 'gallery-btn gallery-btn-prev';
            prevBtn.setAttribute('type', 'button');
            prevBtn.setAttribute('aria-label', '左へスクロール');
            prevBtn.innerHTML = '◀';

            const nextBtn = document.createElement('button');
            nextBtn.className = 'gallery-btn gallery-btn-next';
            nextBtn.setAttribute('type', 'button');
            nextBtn.setAttribute('aria-label', '右へスクロール');
            nextBtn.innerHTML = '▶';

            gallery.appendChild(prevBtn);
            gallery.appendChild(nextBtn);

            function getStep() {
                const card = scrollContainer.querySelector('img') || scrollContainer.firstElementChild;
                if (card) {
                    return card.getBoundingClientRect().width + 16;
                }
                return scrollContainer.clientWidth * 0.7;
            }

            prevBtn.addEventListener('click', function(e) {
                e.preventDefault();
                e.stopPropagation();
                scrollContainer.scrollBy({ left: -getStep(), behavior: 'smooth' });
            });

            nextBtn.addEventListener('click', function(e) {
                e.preventDefault();
                e.stopPropagation();
                scrollContainer.scrollBy({ left: getStep(), behavior: 'smooth' });
            });

            function updateButtonVisibility() {
                const maxScroll = scrollContainer.scrollWidth - scrollContainer.clientWidth;
                if (maxScroll <= 2) {
                    prevBtn.classList.add('disabled');
                    nextBtn.classList.add('disabled');
                    return;
                }
                if (scrollContainer.scrollLeft <= 5) {
                    prevBtn.classList.add('disabled');
                } else {
                    prevBtn.classList.remove('disabled');
                }
                if (scrollContainer.scrollLeft >= maxScroll - 5) {
                    nextBtn.classList.add('disabled');
                } else {
                    nextBtn.classList.remove('disabled');
                }
            }

            scrollContainer.addEventListener('scroll', updateButtonVisibility, { passive: true });
            window.addEventListener('resize', updateButtonVisibility);

            // 画像読み込み後や初期化時の状態更新
            updateButtonVisibility();
            const imgs = scrollContainer.querySelectorAll('img');
            imgs.forEach(function(img) {
                if (!img.complete) {
                    img.addEventListener('load', updateButtonVisibility);
                }
            });
            setTimeout(updateButtonVisibility, 200);
            setTimeout(updateButtonVisibility, 800);
        });
    }

    initScrollGalleries();
    window.addEventListener('load', initScrollGalleries);

    // .callout-with-logo のロゴの高さを、となりの本文の高さに合わせる
    function fitCalloutLogos() {
        document.querySelectorAll('.callout-with-logo').forEach(function(row) {
            const logo = row.querySelector('.callout-logo');
            if (!logo || row.dataset.logoFit) return;
            row.dataset.logoFit = '1';
            const text = Array.from(row.children).find(function(c) { return !c.contains(logo); });
            if (!text) return;
            let tries = 0;
            function fit() {
                // 画面が狭いと本文が縦に長くなるので、ロゴは行の幅の2割までにする
                const maxH = Math.round(row.getBoundingClientRect().width * 0.2);
                const h = Math.min(Math.round(text.getBoundingClientRect().height), maxH);
                // 折りたたまれている間（高さ0）は何もしない
                if (h <= 0 || Math.abs(logo.getBoundingClientRect().height - h) <= 1) {
                    tries = 0;
                    return;
                }
                // ロゴの幅で本文の行数が変わり、高さが行ったり来たりするときは数回でやめる
                if (++tries > 4) return;
                logo.style.height = h + 'px';
            }
            new ResizeObserver(fit).observe(text);
            window.addEventListener('resize', function() { tries = 0; fit(); });
        });
    }
    fitCalloutLogos();

    // 行番号付きで折り返すコード（.code-overflow-wrap）：
    // 折り返した2行目以降を、その行のインデントの位置からはじめる。
    // 先頭の空白の幅を文字数（ch）で --wrap-indent に入れ、style.css の padding-left と text-indent で使う
    function alignWrappedIndent() {
        document.querySelectorAll('pre.numberSource.code-overflow-wrap code > span').forEach(function(line) {
            const indent = line.textContent.match(/^[ \t]*/)[0];
            if (!indent) return;
            const tabSize = parseInt(getComputedStyle(line).tabSize, 10) || 8;
            const width = indent.replace(/\t/g, ' '.repeat(tabSize)).length;
            line.style.setProperty('--wrap-indent', width + 'ch');
        });
    }
    alignWrappedIndent();

    // 長いコードのスクロールの明示：まだ続きがある側（下・右）の端をフェードさせる（style.css の .code-scroll-fade）。
    // コードの見えている範囲（スクロールバーと枠を除く）の位置・大きさを --code-* に入れ、
    // 下・右へスクロールできるときに .can-scroll-down / .can-scroll-right を付ける（style.css）
    // 要素の見た目どおりの不透明な背景色を求める。
    // コードの背景は半透明なので、そのままフェード先にすると下の文字が透けてしまう。
    // 背景が不透明になるまで親をたどり、上から順に色を重ねて合成する
    function opaqueBackground(el) {
        const layers = [];
        for (let node = el; node && node.nodeType === Node.ELEMENT_NODE; node = node.parentElement) {
            const m = getComputedStyle(node).backgroundColor.match(/[\d.]+/g);
            if (!m) continue;
            const c = { r: +m[0], g: +m[1], b: +m[2], a: m[3] === undefined ? 1 : +m[3] };
            if (c.a === 0) continue;
            layers.push(c);
            if (c.a >= 1) break;
        }
        // 一番下は白（ページの背景）から重ねる
        let r = 255, g = 255, b = 255;
        layers.reverse().forEach(function(c) {
            r = c.r * c.a + r * (1 - c.a);
            g = c.g * c.a + g * (1 - c.a);
            b = c.b * c.a + b * (1 - c.a);
        });
        return 'rgb(' + Math.round(r) + ', ' + Math.round(g) + ', ' + Math.round(b) + ')';
    }

    function initCodeScrollHints() {
        document.querySelectorAll('.code-copy-outer-scaffold > div.sourceCode').forEach(function(code) {
            const box = code.parentElement;
            if (box.classList.contains('code-scroll-hint')) return;
            box.classList.add('code-scroll-hint');
            box.style.setProperty('--code-bg', opaqueBackground(code));
            // フェードを描く要素をコードの箱の先頭に入れる（style.css の .code-scroll-fade）
            const fade = document.createElement('div');
            fade.className = 'code-scroll-fade';
            fade.setAttribute('aria-hidden', 'true');
            code.insertBefore(fade, code.firstChild);

            // 縦に長いコードの「すべて表示」ボタン（押すと高さの上限を外す。もう一度押すと折りたたむ）
            const expandBtn = document.createElement('button');
            expandBtn.type = 'button';
            expandBtn.className = 'code-expand-btn';
            box.appendChild(expandBtn);
            // 全体を表示している間は、ボタンをコードの直後に置いて画面の下端に追従させる（position: sticky）。
            // コードの下の余白（margin-bottom）があるとボタンがその分下にずれるので、余白は外側の枠へ移す
            const codeMarginBottom = getComputedStyle(code).marginBottom;
            function setExpanded(expanded) {
                code.classList.toggle('code-expanded', expanded);
                box.classList.toggle('is-expanded', expanded);
                code.style.marginBottom = expanded ? '0' : '';
                box.style.marginBottom = expanded ? codeMarginBottom : '';
                expandBtn.setAttribute('aria-expanded', expanded);
                expandBtn.textContent = expanded ? '▲ 折りたたむ' : '▼ すべて表示';
            }
            setExpanded(false);
            // 高さが変わるときのアニメーション（高さの上限 max-height を、今の高さから変わった後の高さへ動かす）
            const collapsedMaxHeight = getComputedStyle(code).maxHeight;
            const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
            let heightAnimation = null;
            function animateHeight(from, to, onFinish) {
                if (heightAnimation) heightAnimation.cancel();
                if (reduceMotion.matches) {
                    if (onFinish) onFinish();
                    return;
                }
                heightAnimation = code.animate(
                    [{ maxHeight: from }, { maxHeight: to }],
                    { duration: 200, easing: 'ease-in-out', fill: 'forwards' }
                );
                heightAnimation.onfinish = function() {
                    if (onFinish) onFinish();
                    // fill: forwards で残した高さを外し、CSS（.code-expanded など）の高さに戻す
                    heightAnimation.cancel();
                    heightAnimation = null;
                };
            }
            expandBtn.addEventListener('click', function() {
                const from = code.offsetHeight + 'px';
                if (!code.classList.contains('code-expanded')) {
                    // すべて表示：先に全体を表示する状態にしてから、今の高さから全体の高さへ伸ばす
                    setExpanded(true);
                    animateHeight(from, code.scrollHeight + (code.offsetHeight - code.clientHeight) + 'px');
                } else {
                    // 折りたたむ：元の高さまで縮めてから、折りたたんだ状態に戻す
                    code.scrollTop = 0;
                    // 折りたたむと下にあった文章が上がってくるので、コードの先頭が見える位置へ戻す
                    if (box.getBoundingClientRect().top < 0) {
                        box.scrollIntoView({ block: 'start', behavior: reduceMotion.matches ? 'auto' : 'smooth' });
                    }
                    animateHeight(from, collapsedMaxHeight, function() { setExpanded(false); });
                }
            });

            function update() {
                box.style.setProperty('--code-left', (code.offsetLeft + code.clientLeft) + 'px');
                box.style.setProperty('--code-top', (code.offsetTop + code.clientTop) + 'px');
                box.style.setProperty('--code-width', code.clientWidth + 'px');
                box.style.setProperty('--code-height', code.clientHeight + 'px');
                // 端まで1px未満の端数が残ることがあるので、2pxの余裕を見る
                box.classList.toggle('can-scroll-down', code.scrollTop + code.clientHeight < code.scrollHeight - 2);
                box.classList.toggle('can-scroll-right', code.scrollLeft + code.clientWidth < code.scrollWidth - 2);
                // 高さの上限で切れているとき（と、全体を表示しているとき）だけボタンを出す
                box.classList.toggle('can-expand',
                    code.classList.contains('code-expanded') || code.scrollHeight > code.clientHeight + 2);
            }
            code.addEventListener('scroll', update, { passive: true });
            new ResizeObserver(update).observe(code);
            update();
        });
    }
    initCodeScrollHints();

    // === MacBookのモックアップ ===
    // .mac-mockup の画像を、devices.css の MacBook Pro の HTML で包み直す。
    // 画像を包むリンク（lightbox）はそのまま枠の中へ移すので、押すと拡大できるのは変わらない。
    // 枠は 740×434px で描かれるため、包んだ箱の幅に合わせて拡大・縮小する
    function initMacMockups() {
        const DEVICE_WIDTH = 740;
        const DEVICE_HEIGHT = 434;
        document.querySelectorAll('img.mac-mockup').forEach(function(img) {
            if (img.closest('.mac-mockup-wrap')) return;
            const link = img.closest('a.lightbox');
            const content = link || img;
            const wrap = document.createElement('div');
            wrap.className = 'mac-mockup-wrap';
            wrap.innerHTML =
                '<div class="device device-macbook-pro">' +
                    '<div class="device-frame"></div>' +
                    '<div class="device-stripe"></div>' +
                    '<div class="device-header"></div>' +
                    '<div class="device-sensors"></div>' +
                    '<div class="device-btns"></div>' +
                    '<div class="device-power"></div>' +
                '</div>';
            content.parentNode.insertBefore(wrap, content);
            wrap.querySelector('.device-frame').appendChild(content);
            img.classList.add('device-screen');
            img.classList.remove('img-fluid');

            const device = wrap.querySelector('.device');
            function fit() {
                const scale = wrap.clientWidth / DEVICE_WIDTH;
                device.style.transform = 'scale(' + scale + ')';
                wrap.style.height = (DEVICE_HEIGHT * scale) + 'px';
            }
            fit();
            new ResizeObserver(fit).observe(wrap);
        });
    }
    initMacMockups();
});
