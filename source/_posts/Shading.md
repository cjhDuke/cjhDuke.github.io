---
title: "Shading"
description: "此为games101系列课程第七讲的笔记，主要记录了有关Shading的知识"
date: "2026-12-01"
updated: "2026-12-01"
mathjax: true
markdown:
  preserveDisplayMath: true
categories:
  - 笔记
  - 计算机图形学
  - games101
tags:
  - 线性代数
  - Shading
---

# Shading

所谓Shading就是根据物体表面的材质、颜色以及观察方向等信息计算物体表面的颜色。

对于Shading我们一般强调局部的概念，即我们只考虑当前的着色点相关的信息，而不考虑其他物体是否挡住了光线。

![](Shading/shading.png)

如图是一个简单的Shading时的模型，我们借此图简单介绍一下各个参数：

- $\vec{l}$：光照的方向
- $\vec{n}$：着色点的法向量方向
- $\vec{v}$：观察方向

## Blinn-Phong Reflectance Model

那么最后我们需要如何具体计算着色点相关的颜色信息呢？

其中一个重要的模型就是Blinn-Phong，这个模型将着色点最终的结果解释为环境光，漫反射和镜面反射的综合结果。

![](Shading/blinn-phong.png)

## Diffuse Reflection

首先我们先来解释漫反射作用在着色点上的效果是如何计算的。其中第一点需要注意的就是，由于漫反射的作用效果是会向四周发散能量相等的光，故对于同一光线，其作用在同一着色点时从任意角度观察的效果都是相同的。

![](Shading/diffuse reflection.png)

但是我们怎么知道某一束光照到了着色点其具体被接收的能量是多少呢？这就用到了第二点兰伯特余弦定理。

![](Shading/lambert's cosine law.png)

这个定理主要给出了照射到着色点的能量与照射角度的问题。如果照射角度与着色点的法线角度呈$\theta$那么此时接收到的能量就是光线垂直照射到着色点能量的$\cos \theta$。

除此之外，光线照射到着色点的能量显然还与距离有关。

![](Shading/light falloff.png)

光线发射出去时所有的能量是均匀分布在一个球面上的，所以如果距离越远那么这个球的半径越大球越大，故对于球面上的单位面积其能量越少。整体来说对于距离发光点距离为$r$的球面上的单位面积其接收到的能量为$\frac{I}{r^2}$。

故对于漫反射来说我们可以总结其公式：
$$
L_d=k_d (\frac{I}{r^2}) \max(0,\vec{n} \cdot \vec{l})
$$
其中$k_d$为漫反射系数，其随着色点材质会有不同的影响。

![](Shading/k_d.png)