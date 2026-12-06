---
title: "Shading"
description: "此为games101系列课程第七至第九讲的笔记，主要记录了有关Shading的知识"
date: "2026-12-01"
updated: "2026-12-06"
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
  - Mipmap
  - Interpolation
  - Applications of Texture
---

# Shading

所谓Shading就是根据光照、表面材质、法线以及观察方向等信息计算着色点的颜色。

这里先讨论局部光照模型。我们用当前着色点的局部信息和光源信息来计算颜色，暂时把光源到着色点之间的路径视为畅通。

![](Shading/shading.png)

如图是一个简单的Shading时的模型，我们借此图简单介绍一下各个参数：

- $\vec{l}$ 指从着色点指向光源的单位向量
- $\vec{n}$ 指着色点朝向表面外侧的单位法向量
- $\vec{v}$ 指从着色点指向观察者的单位向量

## Blinn-Phong Reflectance Model

那么最后我们需要如何具体计算着色点相关的颜色信息呢？

其中一个重要的模型就是Blinn-Phong，这个模型将着色点最终的结果解释为环境光，漫反射和镜面反射的综合结果。

![](Shading/blinn-phong.png)

### Diffuse Reflection

首先我们来看漫反射是如何计算的。对于理想的Lambert漫反射，在光照不变的情况下，从表面外侧的不同方向观察同一个着色点，看到的亮度是相同的。

![](Shading/diffuse reflection.png)

但是我们怎么知道着色点附近的单位面积接收了多少光呢？这就用到了兰伯特余弦定理。

![](Shading/lambert's cosine law.png)

如图，设光源方向$\vec{l}$与法线$\vec{n}$的夹角为$\theta$。当光从表面正面照过来时，单位面积接收的光照是垂直照射时的$\cos\theta$倍。如果光源在表面背面，这束光对漫反射的贡献就取$0$。

除此之外，光照的强弱还与着色点到光源的距离有关。

![](Shading/light falloff.png)

假设这是一个向各个方向均匀发光的点光源，那么同样的功率会均匀分布在以光源为中心、面积为$4\pi r^2$的球面上。距离越远，球面上的单位面积接收的功率就越少。若用$I$表示距离为$1$处球面上的辐照度，那么距离为$r$处球面上的辐照度就是$\frac{I}{r^2}$。

故对于漫反射来说我们可以总结其公式：
$$
L_d=k_d (\frac{I}{r^2}) \max(0,\vec{n} \cdot \vec{l})
$$
其中$k_d$为漫反射系数，其随着色点材质会有不同的影响。

![](Shading/k_d.png)

### Specular Term

在Blinn-Phong模型中我们同时还要考虑着色点的高光部分。我们可以先看理想镜面反射的情况，如下图所示，指向光源的方向与理想反射方向关于法线对称。当观察方向接近这个理想反射方向时，我们就能看到比较明显的高光。

![](Shading/mirror reflection.png)

那么我们如何判断观察方向与理想反射方向是否接近呢？

![](Shading/half vector.png)

这里我们可以用到半程向量。观察图中的几何关系，把$\vec{l}$和$\vec{v}$相加再归一化，就能得到它们的角平分方向$\vec{h}$。如果观察方向刚好就是理想反射方向，那么$\vec{h}$会与法线$\vec{n}$重合，高光项达到最大值。两者的夹角$\alpha$偏离$0$时，高光就会随之减弱。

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

实际场景中，光还可能先照到别的物体上，再反射到当前着色点。这些间接光照计算起来比较复杂，所以Blinn-Phong模型用了一个简单的近似。我们设环境光强度$I_a$为常量，再乘上材质的环境反射系数$k_a$，给表面补一个基础亮度。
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

同一个光照模型，如果分别放在每个面、每个顶点或每个片元上计算，最后的效果会有什么差别呢？下面这张图分别展示了逐面着色、逐顶点着色和逐片元着色的效果。

![](Shading/shading difference.png)

### Flat Shading

逐面着色就是用三角形的面法线算一次光照，整个三角形共用这次算出的颜色。

![](Shading/flat shading.png)

三角形的面法线也很好求。从同一个顶点出发取两条边，按顶点顺序做叉乘，再把结果归一化，就可以得到单位面法线。

### Gouraud Shading

逐顶点着色就是先用各顶点的法线分别计算光照，得到三个顶点的颜色。光栅化时再插值这三个颜色，得到三角形内各片元的颜色。

![](Shading/gouraud shading.png)

那么对于每一个顶点的法线又应该怎么求得呢？

![](Shading/vertex vector.png)

我们注意到，如果知道原来的曲面是球面，那么顶点法线就可以直接取从球心指向该点的方向。如果手里只有三角网格，那么可以用与这个顶点相邻的面来估计。设$N_i$是相邻面的单位法线，一种简单的做法就是把它们等权求和后归一化。
$$
N_v=\frac{\sum_i N_i}{\left|\sum_i N_i\right|}
$$

### Phong Shading

Phong Shading通常叫逐像素着色，在这里是在每个片元处计算光照。我们先插值三个顶点的法线，再把插值结果归一化，最后用这个法线计算该片元的颜色。

![](Shading/phong shading.png)

这里用到的三角形内插值方法会在后面具体介绍。Phong Shading决定的是在哪一步计算光照，怎么算仍然可以用前面介绍的Blinn-Phong模型。

![](Shading/pixel vector.png)

### Shading Frequency Comparison

从下图可以看到，对于同一个球面，网格越细，三种着色方式的效果就越接近。在较粗的网格上，Gouraud Shading可能漏掉刚好落在三角形内部的窄高光，因为顶点上算出的颜色里没有这个高光。

![](Shading/shading comparison.png)

## Rendering Pipeline

那么这几种着色方法放到渲染管线里分别在哪一步做呢？比如Gouraud Shading可以在顶点着色器里计算颜色，而Phong Shading可以让光栅器插值顶点法线，再交给片元着色器计算光照。

渲染管线本质上是将三维场景中的几何数据转换成二维屏幕上的图像的一系列处理流程。具体有以下这些：

![](Shading/rendering pipeline.png)

1. Vertex Processing：在顶点处理中主要任务是进行MVP变换和顶点属性处理
2. Triangle Processing：将顶点组装成三角形，在光栅化之前进行裁剪、透视除法、视口变换等处理，也可以按设置进行背面剔除
3. Rasterization：光栅化中主要做的就是判断三角形覆盖了哪些采样点，生成片元并对顶点属性进行插值
4. Fragment Processing：片元着色器可以进行纹理采样、计算光照等操作
5. Framebuffer Operations：进行深度测试、模板测试、颜色混合等操作，再将结果写入帧缓冲区

## Shader

Shader本质上是一段运行在GPU上的程序，用于控制渲染管线中某个可编程阶段的计算过程。比如写片元着色器时，我们只需要描述一个片元该怎么处理，GPU会调度这些调用。类似地，顶点着色器里写的是对单个顶点的操作。

## Texture Mapping

我们在着色时有时希望同一个物体的表面有颜色变化，比如木板上的木纹。这时候可以准备一张木纹图，再用纹理坐标告诉渲染器，模型表面的不同位置要去图上的什么位置取颜色。这就是texture mapping。

![](Shading/texture mapping.png)

如图，我们可以给每个三角形的顶点指定2D纹理坐标$(u,v)$。光栅化时先插值得到片元的UV，再用这个UV到纹理上采样。在木板的例子里，采到的颜色就可以作为Blinn-Phong漫反射项里的$k_d$。

## Interpolation

前面的Phong Shading需要插值顶点法线，纹理映射也需要插值顶点的UV。那么具体要怎么插值呢？我们先来看三角形内部的点是如何表示的。

![](Shading/triangle.png)

如图中的$(x,y)$点，我们可以将其与三个顶点进行关联，最终得到如下表达式：
$$
(x,y)=\alpha A + \beta B + \gamma C
$$
其中：
$$
\alpha + \beta + \gamma =1
$$
只要$A,B,C$不共线，与它们在同一平面上的任意一点都可以用这个表达式表示。其中$\alpha,\beta,\gamma$就是这个点的重心坐标。三个值都非负时，点在三角形内或边界上。三个值都大于零时，点就在三角形内部。

我们现在虽然知道了表达式但是仍不清楚$\alpha,\beta,\gamma$这三个值具体是什么，应该怎么求。

![](Shading/barycentric coordinates.png)

若我们将三角形内部的点$P$与三个顶点连起来，如上图，就能用三个小三角形的面积来求$\alpha,\beta,\gamma$。比如$A_A$就是顶点$A$对面的三角形$PBC$的面积，其余两项同理。
$$
\begin{aligned}
\alpha &= \frac{A_A}{A_A+A_B+A_C} \cr
\beta &= \frac{A_B}{A_A+A_B+A_C} \cr
\gamma &= \frac{A_C}{A_A+A_B+A_C} \cr
\end{aligned}
$$
但是这个表达式涉及到面积的计算较为复杂，我们可以将其进行简化：
$$
\begin{aligned}
\alpha &= \frac{-(x-x_B)(y_C-y_B)+(y-y_B)(x_C-x_B)}{-(x_A-x_B)(y_C-y_B)+(y_A-y_B)(x_C-x_B)} \cr
\beta &= \frac{-(x-x_C)(y_A-y_C)+(y-y_C)(x_A-x_C)}{-(x_B-x_C)(y_A-y_C)+(y_B-y_C)(x_A-x_C)} \cr
\gamma &= 1-\alpha-\beta
\end{aligned}
$$
最终我们可以对三角形内部的任意一点都进行插值运算：
$$
V=\alpha V_A+\beta V_B+\gamma V_C
$$
这里的$V$可以是颜色、位置、法线或UV等数值属性。比如用三个顶点的UV做插值，就可以得到片元的UV。插值法线时，还要记得把结果重新归一化。

这里还有一点**需要注意**。视图变换是仿射变换，会保留重心坐标。经过透视投影和透视除法后，屏幕上的重心坐标却可能和投影前不同。比如一条斜着朝远处延伸的边，原来的中点投到屏幕后就可能偏离屏幕上线段的中点。为了得到正确的UV等属性，光栅化时先求屏幕空间的重心权重，再用各顶点裁剪空间坐标的$1/w$对相应权重重新加权并归一化，然后用校正后的权重插值。这就是透视校正插值。

## Texture Filtering

前面通过插值，我们已经得到了片元的UV。那么拿着这个UV去纹理上取颜色时，该取哪些纹素呢？比如同一张地板纹理，近处一个纹素可能被放大到多个屏幕像素，远处一个屏幕像素又可能覆盖很多个纹素。这就分别对应纹理放大和纹理缩小两种情况。

### Texture Magnification

在纹理放大的情况下，采样的位置可能落在几个纹素的中心之间，我们该怎么取颜色呢？下图对比了最近邻、双线性插值和双三次插值（Bicubic）三种方法，这里先讲前两种。

![](Shading/small texture.png)

- 最近邻采样

  第一种方法就是找离采样位置最近的纹素，直接取它的颜色。这样相邻的几个屏幕像素可能取到同一个纹素的颜色，放大后就容易看到块状边缘。

- 双线性插值

  ![](Shading/bilinear interpolation.png)

  双线性插值先找围住采样位置的四个纹素，把它们的颜色记为$u_{00},u_{10},u_{01},u_{11}$，再沿两个方向依次插值。我们先来看一维的情况。已知两个端点的值$v_0,v_1$，就可以根据采样位置在两点之间的相对距离$a$求出这个位置的值。
  $$
  \operatorname{lerp}(a,v_0,v_1)=v_0+a(v_1-v_0)
  $$
  图中的$s,t$分别是采样位置在横向和竖向上的相对距离，都在$[0,1]$内。我们可以先按$s$沿横向插值，得到$u_0,u_1$。
  $$
  \begin{aligned}
  u_0 &= \operatorname{lerp}(s,u_{00},u_{10}) \cr
  u_1 &= \operatorname{lerp}(s,u_{01},u_{11})
  \end{aligned}
  $$
  再按$t$对这两个结果做一次竖向插值，就得到了采样颜色。
  $$
  f(s,t)=\operatorname{lerp}(t,u_0,u_1)
  $$
  从上面的效果图可以看到，双线性插值让纹素之间的颜色过渡更平滑，块状边缘也没有那么明显了。

### Texture Minification

如果反过来，一个屏幕像素覆盖了很多个纹素，只在像素中心采一次又会怎么样呢？

![](Shading/large texture.png)

如上图，左边是参考渲染图，右边是点采样的结果。右图出现了摩尔纹和锯齿，因为纹理在一个像素的覆盖范围内可能已经变化了好几次，只取一个点就容易发生欠采样。

我们可以在一个像素内取多个位置，分别采样纹理再求平均。课件用每像素$512$个样本演示超采样的效果，代价是要做很多次纹理查询。常规MSAA主要增加的是几何覆盖的采样，同一图元覆盖的多个样本可以共享着色结果。那我们能不能把纹理的过滤提前做一部分，等到渲染时再按需取用呢？这就是Mipmap的思路。

#### Mipmap

Mipmap会预先生成一系列分辨率逐级降低的纹理。原始纹理是第$0$层，接下来每一层都先对上一层做低通滤波，比如对局部纹素取平均，再降低分辨率。这样渲染时就可以用不同层级的纹理，近似不同大小的像素覆盖范围。

![](Shading/mipmap.png)

看起来Mipmap保存了很多张纹理，那么到底多占了多少空间呢？以边长为$2$的整数次幂的方形纹理为例，每层长宽都减半，同样格式下每层占用的空间就是上一层的四分之一。设原纹理占用空间为$S$，总共存了$n$层（含原始层），总开销可以写成下面这个式子。
$$
\begin{aligned}
S_{total} &=S+\frac{S}{4}+\cdots+S\left(\frac{1}{4}\right)^{n-1} \cr
          &=\frac{S\left(1-\left(\frac{1}{4}\right)^n\right)}{1-\frac{1}{4}} \cr
\lim_{n \to +\infty} S_{total} &= \frac{4}{3}S
\end{aligned}
$$
实际的层数有限，所以在这个例子里，额外的纹素存储开销不到原纹理的$\frac{1}{3}$。

但是我们怎么知道某个像素被映射到哪个层级的Mipmap上呢？

![](Shading/compute mipmap.png)

我们可以看屏幕上沿$x$或$y$方向移动一个像素时，UV在纹理里分别移动了多远。取这两个距离中较大的一个作为$L$，就能大致估计一个像素在纹理上覆盖的尺度。

如果$(u,v)$是归一化的UV，那么就要分别乘上第$0$层纹理的宽$W$和高$H$，把两个方向的变化量换算成纹素单位。估计出来的连续层级记为$\mathrm{LOD}$。
$$
\begin{aligned}
L &= \max\left(
  \sqrt{\left(W\frac{\partial u}{\partial x}\right)^2+\left(H\frac{\partial v}{\partial x}\right)^2},
  \sqrt{\left(W\frac{\partial u}{\partial y}\right)^2+\left(H\frac{\partial v}{\partial y}\right)^2}
\right) \cr
\mathrm{LOD} &= \log_2 L
\end{aligned}
$$
比如$L=4$时，$\mathrm{LOD}=2$，对应第$2$层。但如果算出来的层级带小数怎么办呢？这时我们还可以用插值。

![](Shading/trilinear interpolation.png)

这就是三线性插值。若LOD落在两个已有层级之间，设$D=\lfloor\mathrm{LOD}\rfloor$，先用同一个UV在第$D$层和第$D+1$层各做一次双线性插值，再按LOD的小数部分混合两个结果。比如LOD为$2.3$，就取第$2$层结果的$70\%$和第$3$层结果的$30\%$。如果LOD超出了已有层级，就取边界层。

然而Mipmap并不能解决所有问题。

![](Shading/mipmap limitation.png)

普通的Mipmap过滤用一个尺度来近似像素在纹理上的覆盖范围。如果覆盖范围又长又窄，比如斜着看地板时，用较长方向的尺度来选层，就可能把短边方向上的一些细节也滤掉，造成过度模糊。

这时候就可以用各向异性过滤，让不同方向使用不同的过滤尺度。下面的Ripmap图就是一个例子。它把纹理的宽和高分别降采样，得到不同长宽的层级，可以用来近似与纹理坐标轴对齐的矩形覆盖范围。

![Ripmap的不同宽高层级](Shading/anisotropic filtering.png)

## Applications of Texture

之前我们已经知道了纹理的左右是给物体表面进行上色的。但是实际上我们可以知道纹理本质上是一种存储并查询空间属性的数据结构，所以纹理存储的可以并不只是简单的RGB颜色，也可以是其他东西。这就使得纹理衍射出了许多其他的应用。

### Environment Texture

 我们可以用纹理来记录环境的信息。其基本思想是假设环境距离物体足够远，那么可以近似的认为环境的信息只与方向有关而与物体无关。

![](Shading/spherical environment map.png)

例如上图，我们可以使用球面来记录环境的信息。需要时将球面展开获取信息。

![](Shading/spherical map problem.png)

但是将球面展开为平面会有一些问题，参考地图，在画面的上下两侧会产生畸变，使得其在图像中的大小会大于实际大小。故我们需要采用新的方法。

![](Shading/cube map.png)

我们可以采用立方体的表示形式，先将球面上的信息映射到立方体上，之后再将立方体展开，这样会少很多的扭曲。

![](Shading/cube map2.png)

### Bump Map

如果我们需要渲染的物体表面存在许多凹陷我们应该怎么做？若是通过建模更加精细的方法的话我们会需要更多的三角形，故会极大增加计算量。此时我们依然可以用材质来解决这个问题。我们利用凹凸贴图来欺骗眼睛，让眼睛误以为这个平面是凹凸不平的。

![](Shading/bump map.png)

由于我们知道眼睛是通过阴影来辨别某处是否有突出或者凹陷，那么我们只需要改变某点的光照结果就可以使其具有凹凸感。显然光照结果与某点的法线有关，所以凹凸贴图只需要存储某点的高度，让该点在计算时考虑高度值重新计算法线，这样就可以获得不同的光照结果了。

![](Shading/bump texture.png)

假设凹凸贴图存储的某点的高度是$h(p)$，那么我们可以知道$dp=c*(h(p+1)-h(p))$，其中$c$表示控制凹凸程度的缩放系数。故我们可以计算出该点的切线是$(1,dp)$，根据切线与法线垂直，我们可以计算变换之后的法线是$n(p)=(-dp,1)$。

如果放到三维的情况下我们可以记录$h(u),h(v)$，计算$\frac{dp}{du}=c*(h(u+1)-h(u)), \frac{dp}{dv}=c*(h(v+1)-h(v))$。与二维类似，最终计算出法线应为$n=(-\frac{dp}{du},\frac{dp}{dv},1)$。

### Displacement Map

虽然凹凸贴图能够让我们的物体表面看起来变得立体，但其实际仍旧是原来光滑的样子，故在有些地方会露馅。例如其阴影仍然会是物体原本的形状而不能展现出表面凹凸不平的感觉。这时我们便需要采用更高级的方法，使用位移贴图。这种贴图会根据高度信息直接移动贴图的位置。

![](shading/map comparison.png)

