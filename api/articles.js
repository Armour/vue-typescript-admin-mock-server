"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getPageviews = exports.deleteArticle = exports.updateArticle = exports.createArticle = exports.getArticle = exports.getArticles = void 0;
const mock = require("./mock-utils");
const articleList = [];
const articleCount = 100;
const mockFullContent = '<p>I am testing data, I am testing data.</p><p><img src="https://wpimg.wallstcn.com/4c69009c-0fd4-4153-b112-6cb53d1cf943"></p>';
for (let i = 0; i < articleCount; i++) {
    articleList.push({
        id: i,
        status: mock.arrayElement(['published', 'draft']),
        title: mock.sentence(6, 10),
        abstractContent: mock.sentences(2),
        fullContent: mockFullContent,
        sourceURL: mock.url(),
        imageURL: mock.imageUrl(),
        timestamp: mock.pastTimestamp(),
        platforms: [mock.arrayElement(['a-platform', 'b-platform', 'c-platform'])],
        disableComment: mock.boolean(),
        importance: mock.randomInt(1, 3),
        author: mock.fullName(),
        reviewer: mock.fullName(),
        type: mock.arrayElement(['CN', 'US', 'JP', 'EU']),
        pageviews: mock.randomInt(300, 500)
    });
}
const getArticles = (req, res) => {
    const { importance, type, title, page = 1, limit = 20, sort } = req.query;
    let mockList = articleList.filter(item => {
        if (importance && item.importance !== +importance)
            return false;
        if (type && item.type !== type)
            return false;
        if (title && item.title.indexOf(title) < 0)
            return false;
        return true;
    });
    if (sort === '-id') {
        mockList = mockList.reverse();
    }
    const pageList = mockList.filter((_, index) => index < limit * page && index >= limit * (page - 1));
    return res.json({
        code: 20000,
        data: {
            total: mockList.length,
            items: pageList
        }
    });
};
exports.getArticles = getArticles;
const getArticle = (req, res) => {
    const { id } = req.params;
    for (const article of articleList) {
        if (article.id.toString() === id) {
            return res.json({
                code: 20000,
                data: {
                    article
                }
            });
        }
    }
    return res.json({
        code: 70001,
        message: 'Article not found'
    });
};
exports.getArticle = getArticle;
const createArticle = (req, res) => {
    const { article } = req.body;
    return res.json({
        code: 20000,
        data: {
            article
        }
    });
};
exports.createArticle = createArticle;
const updateArticle = (req, res) => {
    const { id } = req.params;
    const { article } = req.body;
    for (const v of articleList) {
        if (v.id.toString() === id) {
            return res.json({
                code: 20000,
                data: {
                    article
                }
            });
        }
    }
    return res.json({
        code: 70001,
        message: 'Article not found'
    });
};
exports.updateArticle = updateArticle;
const deleteArticle = (req, res) => {
    return res.json({
        code: 20000
    });
};
exports.deleteArticle = deleteArticle;
const getPageviews = (req, res) => {
    return res.json({
        code: 20000,
        data: {
            pageviews: [
                { key: 'PC', pageviews: 1024 },
                { key: 'Mobile', pageviews: 1024 },
                { key: 'iOS', pageviews: 1024 },
                { key: 'Android', pageviews: 1024 }
            ]
        }
    });
};
exports.getPageviews = getPageviews;
