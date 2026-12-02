---
title: "Shading"
description: "此为games101系列课程第七、八讲的笔记，主要记录了有关Shading的知识"
date: "2026-12-01"
updated: "2026-12-02"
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
  - Rendering Pipeline
  - Shader
  - Texture Mapping
  - Blinn-Phong Reflection Model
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

### Diffuse Reflection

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

### Specular Term

在Blinn-Phong模型中我们同时还要考虑着色点的镜面反射，简单而言就是着色点的高光部分。镜面反射不同于漫反射，只有在特定的角度才能被看到。根据已知知识，光线在该着色点的出射角度与入射角度关于该点的法线对称。所以只有当观察角度与出射角度较为接近时才能观察到较明显的镜面反射现象。

![](Shading/mirror reflection.png)

那么我们如何判断观察角度与当前光线在该着色点的出射角度是否接近呢？

![](Shading/half vector.png)

这里我们可以采用计算半程向量的方式。观察图中的几何关系，我们有惊人的发现，当光线的向量与观察角度的向量取个中间值也就是求个半程向量后，若该半程向量与着色点的法线向量的夹角$\alpha$越小则表明观察角度与光线出射角度越接近。

具体的计算方式如下：
$$
\vec{h}=\frac{\vec{l}+\vec{v}}{\left|{\vec{l}+\vec{v}}\right|}
$$

$$
L_s=k_s(\frac{I}{r^2})\max(0,\cos \alpha)^p=k_s(\frac{I}{r^2})\max(0,\vec{n}\cdot\vec{h})^p
$$

该式的整体与前面的漫反射的较为相似，但是可以发现最后的余弦项上多了一个指数$p$，这是为什么呢？因为实际生活中我们观察到的高光部分较为小，如果只用一次项那么需要角度变得较大时余弦值才会变小，故我们通过增加余弦项的次数来达到高光部分较小的效果。指数作用的具体效果可以看下图：

![](Shading/cosine power plots.png)

观察上图可以发现当指数项增大时余弦项会在更小的角度时达到较小的值，这会更加符合我们实际观察到的高光的效果。

关于指数项$p$作用在实际渲染效果可看下图：

![](Shading/cosine effect.png)

可以看到当指数项越大时物体渲染的高光部分就越小。

### Ambient Term

实际环境中不仅仅只有漫反射和镜面反射，可能还会有照射到其他物体上再反射到着色点的光等等，我们统一把这些光归为环境光。实际环境光的计算显然较为复杂，而Blinn-Phong的模型中直接简单暴力的把环境光定义为本来在背景中就有的均匀光照，为物体表面提供一个基础亮度。故其计算公式为：
$$
L_a=k_aI_a
$$

### Reflection Result

最终根据Blinn-Phong的模型我们可以计算得到一个着色点的着色情况，可以直接将漫反射、镜面反射和环境光的作用效果叠加。计算公式为：
$$
L=L_a+L_d+L_s=k_aI_a+k_s(\frac{I}{r^2})\max(0,\vec{n}\cdot\vec{h})^p+k_d (\frac{I}{r^2}) \max(0,\vec{n} \cdot \vec{l})
$$
![](Shading/blinn-phong reflection model.png)

## Shading Frequency

实际着色过程中着色频率对最终的效果差别也很大。目前我们需要先了解三种不同频率的着色，分别是逐面着色、逐点着色以及逐片元着色。以下是三种不同着色频率的效果图：

![](Shading/shading difference.png)

### Flat Shading

逐面着色即对每个三角形使用一个面法线并使用同一种着色效果。

![](Shading/flat shading.png)

对于每个三角形的面法线我们也很好求，只需要知道任意两条边，并将它们进行叉乘运算就可知道。

### Gouraud Shading

逐顶点着色即意味着对每个点使用一个法线，并对每一个点使用一种着色效果，对于三角形内部的点进行插值计算。

![](Shading/gouraud shading.png)

那么对于每一个顶点的法线又应该怎么求得呢？

![](Shading/vertex vector.png)

我们注意到如果是一个圆，那么其上一点的法线方向就是圆心与该点的连线方向，故对于其他情况我们也可以使用类似的思路。显然一个点连接着多个面，那我们就可以定义该点的法线就是多个面的加权平均后归一化：
$$
N_v=\frac{\sum_i N_i}{\left|\sum_i N_i\right|}
$$

### Phong Shading

逐像素着色即对每个像素取其法线，并使用一种着色效果。

![](Shading/phong shading.png)

对于每个像素的法线求法，我们可以使用三角形内插值的方法，这里暂不过多赘述。

![](Shading/pixel vector.png)

### Shading Frequency Comparison

我们会想当然的认为由于着色频率的不同，显然逐面着色的效果会比逐像素着色的效果差很多，然而并不是。事实上如果建模越精细，三角形的面数够多，那么三种不同着色频率的最终效果并不会差特别多。

![](Shading/shading comparison.png)

## Rendering Pipeline

渲染管线本质上是将三维场景中的几何数据转换成二维屏幕上的图像的一系列处理流程。具体有以下这些：

![](Shading/rendering pipeline.png)

1. Vertex Processing：在顶点处理中主要任务是进行MVP变换和顶点属性处理
2. Triangle Processing：此步中主要是对原先的点进行处理，进行图元组装组成三角形，进行裁剪、背面剔除、透视除法、视口变换等操作
3. Rasterization：光栅化中主要做的就是判断三角形覆盖了哪些采样点，生成片元并对顶点属性进行插值
4. Fragment Processing：片元处理中主要进行光照计算，纹理采样等操作
5. Framebuffer Operations：帧缓冲操作中主要进行深度测试、模版测试、颜色混合，将结果写入帧缓冲区

## Shader

shader本质上是一段运行在GPU上的程序，用于控制渲染管线中某个可编程阶段的计算过程。需要注意在shader中不需要做循环把所有片元遍历一遍，GPU会自行调用大量shader对每个片元进行渲染，故只需要编写对一个片元的操作即可。

## Texture Mapping

我们在最终进行着色的时候显然不会想每个着色点只有单调的颜色，而是需要有一定的变化，例如出现木纹的纹理。这时候我们可以编写一种材质，并让材质上的点与我们需要着色的3D物品之间做好一一对应。这一步我们便称作为texture mapping。

![](Shading/texture mapping.png)

如图我们有一个3D的模型以及一个2D的材质图，而texture mapping所做的就是将3D模型上的$(x,y,z)$点与材质图上的$(u,v)$点关联起来。若以blinn-phong模型为例的话就是每种光照作用公式的$k_s,k_d$。