// 广告图片放大预览核心逻辑
function initAdPreview() {
    // 第一步：清除广告卡片原有所有点击事件（解决重复绑定）
    const adCards = document.querySelectorAll('.ad-card');
    adCards.forEach(card => {
        // 克隆节点替换原节点，清除所有原有事件
        const newCard = card.cloneNode(true);
        card.parentNode.replaceChild(newCard, card);
    });

    // 创建全局放大层（首次点击时生成，复用）
    let previewLayer = document.getElementById('ad-preview-layer');
    if (!previewLayer) {
        previewLayer = document.createElement('div');
        previewLayer.id = 'ad-preview-layer';
        previewLayer.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100vw;
            height: 100vh;
            background: rgba(0,0,0,0.85);
            z-index: 9999;
            display: none;
            align-items: center;
            justify-content: center;
            cursor: pointer;
        `;
        // 放大图片容器
        const previewImg = document.createElement('img');
        previewImg.id = 'ad-preview-img';
        previewImg.style.cssText = `
            max-width: 90%;
            max-height: 90%;
            object-fit: contain;
            border-radius: 8px;
        `;
        previewLayer.appendChild(previewImg);
        document.body.appendChild(previewLayer);

        // 点击放大层关闭
        previewLayer.addEventListener('click', function() {
            previewLayer.style.display = 'none';
        });
        // ESC键关闭
        document.addEventListener('keydown', function(e) {
            if (e.key === 'Escape' && previewLayer.style.display === 'flex') {
                previewLayer.style.display = 'none';
            }
        });
    }

    // 重新获取克隆后的广告卡片，绑定新事件
    const newAdCards = document.querySelectorAll('.ad-card');
    newAdCards.forEach(card => {
        card.addEventListener('click', function(e) {
            e.preventDefault(); // 阻止原有跳转（如有）
            e.stopPropagation();

            // 1. 获取真实广告ID和标签（从device-utils.js渲染的属性中取）
            const adId = this.getAttribute('data-adid');
            const tag = this.getAttribute('data-tag') || 'others';

            // 2. 调用device-utils.js原生的reportAdClick（带Promise，无接口404）
            if (window.reportAdClick && adId) {
                window.reportAdClick(adId, tag).then(data => {
                    console.log('广告点击上报成功（原生接口）：', data);
                }).catch(err => {
                    console.log('广告点击上报失败（原生接口）：', err);
                });
            }

            // 3. 放大展示广告图片
            const adImg = this.querySelector('.news-img');
            if (adImg) {
                const previewImg = document.getElementById('ad-preview-img');
                previewImg.src = adImg.src;
                previewImg.alt = adImg.alt;
                previewLayer.style.display = 'flex';
            }
        });
    });
}

// 页面加载完成后初始化（改为DOMContentLoaded，避免冲突）
document.addEventListener('DOMContentLoaded', function() {
    // 延迟初始化，确保广告加载完成
    setTimeout(initAdPreview, 200);
});