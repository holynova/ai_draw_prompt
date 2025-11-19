用js创建一个爬虫
从https://imageprompt.org/zh/inspiration页面开始
找到页面中所有"更多"按钮, 每个按钮代表一个group, 是group字段
进入"更多"页面后,  每张图片代表一种style, 是style字段
点击每张图片, 进入图片详情页
图片详情页中, 有紫色的文字, 是"图片提示词", 获取这段文字, 作为prompt字段
抓取完所有图片提示词后, 用json格式输出, 将抓取的文字放入json字段中
[{
group:"groupName",prompt:"foo",style:"styleName"
}]

