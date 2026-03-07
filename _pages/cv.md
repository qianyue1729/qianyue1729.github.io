---
layout: archive
title: "简历"
permalink: /cv/
author_profile: true
redirect_from:
  - /resume
---

{% include base_path %}

基本信息
======
- 姓名：王祥雨
- 电话：176-6267-5165
- 邮箱：wangxiangyu666@bupt.edu.cn
- GitHub：<https://github.com/qianyue1729>
<!-- TODO: 补充 Google Scholar、个人主页镜像等链接 -->

教育背景
======
* 本科 · 信息安全专业 · 北京邮电大学（2021.09 - 2025.07）
  * 专业成绩：3.31/4
  * 英语水平：CET-4 527；CET-6 465
  * 核心课程：线性代数(94)、信息隐藏与数字水印(96)、高级智能安全(92)、机器智能与信息对抗(92)

科研经历
======
* 2025.04 - 2025.07：面向 Telegram 群聊场景的极端情绪识别
  * 中国科学院软件研究所并行软件与计算科学实验室 · 实习生
  * 参与群聊数据集构建与清洗，设计并执行 LLM 实验，验证情绪识别与分析方案的有效性
  <!-- TODO: 补充模型、评测指标与数据集规模 -->
* 2024.12 - 2025.02：基于深度学习的机器鱼障碍检测与距离预测
  * 北京大学工学院智能仿生实验室
  * 引入 STFT 优化特征提取，结合 YOLO 与 CNN 回归分析，将二分类障碍物感知转化为距离预测
  <!-- TODO: 补充实验误差与可视化示例 -->

* 2023.12 - 2024.06: 基于深度学习的网络层析拥塞状态识别
  * 设计基于 AAE 与 LSTM 的混合模型，利用时空特征实时识别网络链路拥塞状态，提升多路径网络拥塞检测准确率
  * 贡献：参与方法设计与实验流程，负责数据收集、分析和可视化，并产出学术论文

项目经历
* 2024.11 - 2025.04：无人机网络渗透测试方法的研究与实现（本科毕业设计）
  * 仿真平台构建：跨层建模的无人机高精度仿真平台，集成主流协议，搭建基于 Dash 的 3D 可视化与自动化数据分析模块
  * 多维渗透模拟：自主研发测试模块，深度模拟 WiFi Deauth、GPS 信号诱骗、蠕虫入侵与协同 DDoS 攻击
  * 防御机制评估：量化复杂攻击对吞吐量与丢包率的影响，验证 PMF 等系统防御机制有效性
  <!-- TODO: 补充实验环境、参数与结果图 -->
* 2023.06 - 2023.07：信息安全攻防对抗综合实验
  * 搭建渗透测试与防御联调环境，覆盖 WordPress 插件、WebLogic、Linux 内核等多层级漏洞
  * 复现 SQL 注入（CVE-2024-35548）、权限提升（CVE-2024-1086）、XSS（CVE-2023-6933）等攻击链
  * 基于 BERT 的流量分类与基于 DQN/GAN 的 WAF 策略优化
    * 主动防御技术：基于深度强化学习（DQN）动态优化WAF策略，引入生成对抗训练（GAN）框架提升WAF泛化能力
个人兴趣
======
* 马拉松：10公里 36:07；半程 1:36:48；全程 3:47:40
  * 数据分析与可视化

Publications
======
  <ul>{% for post in site.publications reversed %}
    {% include archive-single-cv.html %}
  {% endfor %}</ul>
<!-- TODO: 如需展示 Talks/Teaching，可保留以下区块并补充内容
Talks
======
<ul>{% for post in site.talks reversed %}
  {% include archive-single-talk-cv.html  %}
{% endfor %}</ul>

Teaching
======
<ul>{% for post in site.teaching reversed %}
  {% include archive-single-cv.html %}
{% endfor %}</ul>
-->
