<%@ page contentType="text/html;charset=UTF-8" language="java" %>
<%@ taglib prefix="c" uri="jakarta.tags.core" %>
<!DOCTYPE html>
<html>
<head>
    <title>${currentCategory.categoryName}</title>
    <link rel="stylesheet" href="<c:url value="/css/style.css"/>">
    <script src="<c:url value="/js/device-utils.js"/>"></script>
    <!-- 新增广告放大脚本 -->
    <script src="<c:url value="/js/ad-preview.js"/>"></script>
</head>
<body>
<%@ include file="/common/header.jsp" %>

<div class="category-container">
    <h2>${currentCategory.categoryName}</h2>
    <div class="news-list">
        <c:choose>
            <c:when test="${empty newsList}">
                <div class="no-result">暂无该分类的新闻</div>
            </c:when>
            <c:otherwise>
                <%-- 广告卡片 --%>
                <div id="ad-container-0" class="news-card ad-card">
                    <span class="ad-tag">广告</span>
                    <img src="<c:url value="/images/ad-default.jpg"/>" alt="广告加载中" class="news-img">
                    <h3 class="news-title">【广告】猜你喜欢</h3>
                </div>

                <%-- 新闻列表（11条）--%>
                <c:forEach items="${newsList}" var="news" varStatus="status">
                    <div class="news-card">
                        <a href="<c:url value="/detail?id=${news.newsId}"/>">
                            <img src="<c:url value="/images/${news.coverImg}"/>" alt="${news.title}" class="news-img">
                            <h3 class="news-title">${news.title}</h3>
                        </a>
                    </div>
                </c:forEach>
            </c:otherwise>
        </c:choose>
    </div>

    <%-- 分页控件 --%>
    <div class="pagination">
        <button onclick="goPage(${pageNum - 1})" ${pageNum == 1 ? 'disabled' : ''}>上一页</button>
        <button onclick="goPage(${pageNum + 1})" ${pageNum == totalPage ? 'disabled' : ''}>下一页</button>
    </div>
</div>

<script>
    // 分页跳转
    function goPage(pageNum) {
        if (pageNum < 1 || pageNum > ${totalPage}) return;
        window.location.href = '<c:url value="/category"/>?categoryId=${currentCategory.categoryId}&pageNum=' + pageNum + '&pageSize=${pageSize}';
    }

    // 只在页面加载完成后初始化广告预览
    document.addEventListener('DOMContentLoaded', function() {
        if (window.initAdPreview) {
            setTimeout(initAdPreview, 300);
        }
    });
</script>

<%@ include file="/common/footer.jsp" %>
</body>
</html>