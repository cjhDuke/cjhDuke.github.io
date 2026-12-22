---
title: Color and Perception
published: 2026-12-22T00:00:00.000Z
updated: 2026-12-22T00:00:00.000Z
description: 详细梳理 GAMES101 第二十讲核心内容。前半部分承接第 19 讲深入探讨光场与光场相机的原理及应用；后半部分系统讲解色彩的物理基础、人眼生物结构、三色理论、同色异谱、色彩匹配与各大主流色彩空间。
category: 计算机图形学
tags:
  - 计算机图形学
  - Light Field
  - Color
  - Perception
  - Metamerism
  - Color Space
  - CIE XYZ
  - GAMES101
draft: false
---

# Color and Perception

本讲内容主要分为两大核心板块：前半部分承接上一讲，探讨如何通过**光场（Light Field / Lumigraph）**记录和重建三维世界中所有方向的光线信息，并介绍光场相机的成像与计算重聚焦原理；后半部分则聚焦于**色彩与人类感知（Color and Perception）**，从物理世界的电磁波、人眼的生物结构、三色视觉理论，一直延伸到同色异谱、色彩匹配、CIE XYZ 以及各类主流色彩空间的构建逻辑。

---

## Light Field / Lumigraph

在传统的几何渲染和相机成像中，我们通常只关注从特定视点投射到二维传感器上的光线积分。然而，为了更彻底地摆脱传统相机“只记录平面积分结果”的限制，图形学引入了**光场（Light Field / Lumigraph）**的概念。光场让我们得以完整捕捉空间中所有方向的光线。

### The Plenoptic Function

* **核心直觉**：全光函数是图形学中一个极其优雅的理论抽象。它试图回答这样一个终极问题：“在宇宙中的任何时间、任何地点、从任何方向、看到任何波长（颜色）的光线，其强度究竟是多少？”
* **核心公式**：
  $$
  P = P(\theta, \phi, \lambda, t, V_x, V_y, V_z)
  $$
  其中，$(\theta, \phi)$ 表示光线的传播方向，$\lambda$ 是光的波长（决定颜色），$t$ 代表时间，而 $(V_x, V_y, V_z)$ 则代表三维空间中的观测位置。

![全光函数概念图](./plenoptic_function.png)

7D 全光函数虽然在理论上完美无缺，但在现实中却根本无法被完整存储和计算。假设我们要采样一个动态的、彩色的 7D 全光函数，由于空间、方向、波长和时间都是连续且维度极高的，所需记录的数据量将达到天文数字（远远超出人类现有存储和传输设备的极限）。因此，我们必须在特定假设下对其进行降维。

---

### From 7D to 4D Light Field

为了让全光函数具备工程可行性，我们需要逐步削减冗余维度：
1. **去除时间维度 $t$**：如果我们只考虑静态场景，时间变量就可以被剔除，全光函数降为 6D。
2. **处理波长 $\lambda$**：如果我们按照常规的 RGB 三通道分别处理（或在特定光谱通道采样），连续的波长可以离散化，等效为降低或分离维度。
3. **利用物理空间中的光线守恒**：在真空或无遮挡的透明介质中，光线沿直线传播，其能量（Radiance）在沿途保持不变。这意味着，如果我们知道了一条直线上的起点和终点，这条直线上的光强就完全确定了。由于光线所在的直线可以用两个平面上的交点来唯一确定，我们便可以去掉沿光线方向的位置冗余，将原本复杂的空间坐标与方向彻底压缩，最终降维为优雅的 **4D 光场**（由 2D 位置 + 2D 方向构成）。

![4D 光线复用与降维](./ray_reuse_4d.png)

* **Two-Plane Parameterization**：
  为了在数学和计算机中方便地表示和索引 4D 光场，最经典的方法是**双平面参数化**。我们设定两个平行的平面：一个平面 $(s,t)$ 代表相机视点所在的平面（Camera Plane），另一个平面 $(u,v)$ 代表景物或成像所在的平面（Image/Object Plane）。空间中穿过这两个平面的任意一条光线，都可以被精确地由交点坐标 $(u, v, s, t)$ 唯一确定。

![双平面参数化几何表示](./lightfield_two_plane.png)

* **Geometric Meaning of $(u,v)$ and $(s,t)$**：
  * **固定 $(s,t)$，改变 $(u,v)$**：这意味着我们的视点（相机位置）保持不变，而在物体/成像平面上遍历所有的像素，这正好对应了**一张普通的 2D 图像（An image）**。
  * **固定 $(u,v)$，改变 $(s,t)$**：这意味着我们锁定了空间中的某一个物体表面点，然后从不同的视点位置 $(s,t)$ 去观察它。此时我们可以清晰地捕捉到该点由于视角变化产生的视差（Disparity）以及高光、反射的动态变化。

![uv与st坐标的物理意义](./lightfield_uv_st_meaning.png)

双平面参数化之所以在计算机图形学和硬件采集（如相机阵列）中备受青睐，是因为它将高维、复杂的射线查询转化为规则的四维网格查表。结合双线性插值（Bilinear Interpolation），系统可以极为高效地从采样的光场数据中重建任意视角的射线颜色。

---

### Light Field Camera

* **核心直觉**：普通相机在曝光时，主镜头将来自不同方向的光线汇聚并混合在传感器同一个像素上，记录的是 Irradiance（方向积分值），因此拍完之后无法改变焦点或视点。而光场相机（如著名的 Lytro 相机）则在主镜头与传感器之间巧妙地插入了一个**微透镜阵列（Microlens Array / 蝇眼结构）**。微透镜阵列将原本混合在一起的光线按入射方向分流，打在后方不同的子像素上，从而使单张照片同时记录了空间位置与方向信息。

![相机阵列与微透镜阵列](./camera_array_and_lenslet.png)

![Lytro 光场相机实物与原理](./lytro_camera.png)

* **Pixel Blocks and Computational Refocusing**：
  * **普通相机**：每个像素对应一个主透镜区域，把所有方向的光线积分成一个标量。
  * **光场相机**：每个微透镜下方覆盖一个微小的像素块（Pixel Block），该像素块中的不同子像素对应记录了来自该微透镜不同方向的 Radiance。

![光场相机像素块特写](./lightfield_pixel_block.png)

利用这种将空间与方向解耦的数据结构，我们在计算机中就可以做两件非常酷的事情：
1. **Computational Refocusing**：如果我们把每个微透镜像素块中具有特定规律的子像素提取并加权求和，就相当于把虚拟相机的对焦平面进行了前后移动——**实现了“先拍照、后对焦”**。
2. **Multi-view Rendering**：通过抽取不同微透镜中对应相同相对位置的子像素，我们可以无缝合成出不同观察角度的透视画面。

![计算重聚焦原理](./lightfield_refocusing.png)

当然，光场相机并非完美无缺。它的核心代价与局限在于**空间分辨率与角度分辨率的权衡（Trade-off）**：传感器的总像素是有限的，分配给方向（微透镜阵列）的像素越多，最终还原出的图像空间分辨率就必然大幅下降；此外，其硬件制造成本高、数据处理量巨大，这也是其未能在消费级市场全面取代传统相机的重要原因。

---

## Physical Basis of Color

离开光场后，我们进入第二大核心板块：**色彩与感知（Color and Perception）**。

* **核心直觉**：在物理学层面上，光是电磁波的一种，人眼可见的光谱波长非常狭窄，大约在 $400\text{nm} \sim 700\text{nm}$ 之间。我们可以用**谱功率分布（Spectral Power Distribution, SPD）** $s(\lambda)$ 来定量描述光在各个波长上的能量分布。并且，SPD 具有极强的**线性叠加性**：两种不同的光混合后的 SPD，等于它们各自 SPD 的线性相加。
* 然而，图形学中一个颠覆直觉的核心结论是：**颜色本身并不是光的客观物理属性，而是光打在物体上反射后进入人眼，经由视网膜与大脑神经系统共同作用产生的一种主观感知现象**。

![可见光谱与波长分布](./visible_spectrum.png)

![常见光源的谱功率分布 SPD](./spd_light_sources.png)

---

## Biological Basis of Color and Tristimulus Theory

* **核心直觉**：人眼是如何将无限维、连续变化的物理光谱 $s(\lambda)$ 压缩并转化为我们脑海中丰富多彩的颜色体验的呢？这必须从人眼的生物解剖结构寻找答案。

![人眼生物结构剖面](./human_eye_anatomy.png)

* **Photoreceptor Cells**：
  * **视杆细胞（Rods）**：数量极多（约 1.2 亿个），对微弱光线极度敏感，主要负责夜间或暗光下的视觉（夜视），但它们无法区分颜色，只能感知明暗灰阶。
  * **视锥细胞（Cones）**：数量相对较少（约 600 万至 700 万个），在明亮光线（明视觉）下工作，是人类感知色彩的主力。视锥细胞根据其光谱响应峰值可分为三类：**$S$ 细胞（Short，对短波/蓝色敏感）**、**$M$ 细胞（Medium，对中波/绿色敏感）**、**$L$ 细胞（Long，对长波/红色敏感）**。虽然不同人类个体眼中的这三种细胞比例和具体响应曲线存在差异，但人类大脑具备惊人的自适应校准能力。

![视杆细胞与视锥细胞对比](./rods_and_cones.png)

![三种视锥细胞的光谱响应曲线](./cone_spectral_response.png)

* **Tristimulus Theory**：
  人眼在接收到连续的光谱分布 $s(\lambda)$ 时，并不会去逐个波长精确测量能量，而是将其分别与三种视锥细胞的光谱敏感响应曲线 $r_S(\lambda), r_M(\lambda), r_L(\lambda)$ 进行积分投影，最终将无限维的光谱降维压缩为仅仅 **3 个标量神经响应值** $(S, M, L)$:
  $$
  S = \int r_S(\lambda) s(\lambda)\, d\lambda, \quad M = \int r_M(\lambda) s(\lambda)\, d\lambda, \quad L = \int r_L(\lambda) s(\lambda)\, d\lambda
  $$

![三色理论投影降维示意图](./tristimulus_projection.png)

这一生理机制决定了人类天生就是“三色视者”，这也是现代彩色显示技术（如 RGB 屏幕）能够用红、绿、蓝三种原色“欺骗”人眼视觉系统的根本生理学依据。

---

## Metamerism and Color Matching

### Metamerism

* **核心直觉**：由于人眼将无限维的物理光谱压缩到了仅有 3 个维度的神经响应 $(S, M, L)$，这就必然会导致严重的“多对一”信息映射——**两条完全不同的物理光谱分布 $s_1(\lambda) \neq s_2(\lambda)$，只要它们与视锥细胞响应曲线积分出来的 $(S, M, L)$ 完全相同，人眼就会感知为绝对相同的颜色**。这种现象被称为**同色异谱（Metamerism）**。同色异谱是彩色电视、电脑显示器和打印机能够成立的基石：屏幕不需要还原自然的复杂光谱，只需要发出特定比例的 RGB 光，让其积分值与目标物体相同即可。

![同色异谱现象原理图](./metamerism.png)

---

### Additive Color Matching and CIE RGB

* **核心直觉**：为了在工业和工程上精确复现颜色，科学家们设计了**加色匹配实验**：让观察者调节三种标准单色原色（Red, Green, Blue），观察它们如何组合才能在视觉上与给定的测试光谱完全一致。然而在实验中人们发现，对于某些特定波长的单色光，无论怎么调节正的 R、G、B 强度都无法拼出目标颜色——唯一的办法是**把某一种原色（比如红色）加到测试光那一侧去**。在数学上，这就相当于给该原色赋予了一个**负权重（Negative Weights）**。

![加色匹配与负权重实验](./color_matching_negative.png)

* **CIE RGB Color Matching Functions**：
  通过大量标准观察者的实验数据，CIE 测定了在各个可见光波长下匹配单位能量单色光所需的三原色比例，即 **CIE RGB 颜色匹配函数** $\bar{r}(\lambda), \bar{g}(\lambda), \bar{b}(\lambda)$。对于任意未知的物理光谱 $s(\lambda)$，其所需的三原色分量可以通过如下积分计算：
  $$
  R = \int s(\lambda)\bar{r}(\lambda)\,d\lambda, \quad G = \int s(\lambda)\bar{g}(\lambda)\,d\lambda, \quad B = \int s(\lambda)\bar{b}(\lambda)\,d\lambda
  $$

![CIE RGB 颜色匹配函数曲线](./cie_rgb_matching_functions.png)

---

## Color Spaces

### Standard RGB and CIE XYZ

* **核心直觉**：为了消除 CIE RGB 匹配函数中烦人的负值，并且让转换后的其中一个通道能够直接代表**亮度（Luminance）**，国际照明委员会（CIE）定义了一组**虚拟三原色（CIE XYZ）**。其对应的颜色匹配函数 $\bar{x}(\lambda), \bar{y}(\lambda), \bar{z}(\lambda)$ **全为非负值**，且 **$Y$ 通道直接精确对应人眼的亮度感知**。

![CIE XYZ 颜色匹配函数曲线](./cie_xyz_matching_functions.png)

* **Separation of Luminance and Chromaticity**：
  为了在研究颜色时剥离绝对亮度的干扰，我们将 XYZ 三个分量进行归一化：
  $$
  x = \frac{X}{X+Y+Z}, \quad y = \frac{Y}{X+Y+Z}, \quad z = \frac{Z}{X+Y+Z} \quad (x+y+z=1)
  $$
  由于 $z = 1 - x - y$，我们仅用 $(x,y)$ 两个坐标就可以把所有可能的纯色和混合色绘制在平面上，从而得到了著名的**马蹄形 CIE 色度图（Chromaticity Diagram）**。色度图外围的弧线是纯单色光谱轨迹（Spectral Locus），内部充斥着各种饱和度的混合色，中心白点大致位于 $(1/3, 1/3)$ 附近。

![CIE 色度图与马蹄形光谱 locus](./cie_chromaticity_diagram.png)

* **Gamut**：
  色度图内马蹄形区域代表了人眼能够感知的全部色度集合。而任意显示设备或色彩空间（如 sRGB、Adobe RGB）所使用的三原色在色度图上连起来构成的三角形，就是该色彩空间能够表示的**色域（Gamut）**。三角形越大，能呈现的鲜艳颜色越多。

![各种色彩空间的 Gamut 对比](./color_gamut.png)

---

### Perceptually Organized Color Spaces

* **HSV**：
  为了更契合人类艺术创作和拾色器的直觉，HSV 模型将颜色组织为色调（Hue）、饱和度（Saturation）和明度（Value）三个圆锥/圆柱坐标轴，极大地便利了图形学中的颜色调整。

![HSV 色彩空间圆锥模型](./hsv_color_space.png)

* **CIELAB and Opponent Color Theory**：
  人类视觉系统在处理颜色时，不仅有三色理论，还遵循**对立色理论（Opponent Color Theory）**：视网膜和大脑早期的神经通路将感光信号转换为了三对对立通道——**明暗（黑-白）**、**红-绿**、**蓝-黄**（这也是为什么我们能想象出“蓝绿色”、“黄红色”，却无法想象“红绿色”或“黄蓝色”）。在此基础上，CIE 推导出了 **CIELAB 色彩空间**，它具有极佳的**感知均匀性（Perceptually Uniform）**——在 $L^*a^*b^*$ 空间中相等的几何欧氏距离，非常近似于人眼感觉上去相等的色差。
  此外，人眼对颜色的感知具有强烈的**相对性与视觉适应性（Everything is Relative / White Balancing）**，大脑会根据周围环境光源自动进行白平衡和色彩恒常性调整。

![CIELAB 色彩空间与对立色理论](./cielab_opponent_color.png)

---

### CMYK: A Subtractive Color Space

* **核心直觉**：与发光显示器采用的加色模型（RGB）截然不同，印刷和颜料工业使用的是**减色模型（Subtractive Color Space）**。青（Cyan）、品红（Magenta）、黄（Yellow）颜料通过吸收特定波长的光来反射其余颜色，混合得越多，反射光越少，颜色越暗。
* **Why Black (Key) is Needed?**：
  理论上，等量的 C、M、Y 叠印理应吸收所有光得到黑色，但由于现实中的油墨和颜料存在杂质，混合出来的往往是浑浊不清的深棕色；同时，在日常排版印刷中，黑色文字和线条的占比极高，如果每次都用三层彩色油墨去叠印黑色，不仅成本高昂，还会让纸张吸收过多水分而变形。因此，现代印刷引入了独立的黑色油墨（K），合称为 **CMYK** 印刷标准。

![CMYK 减色空间与印刷原理](./cmyk_subtractive.png)

至此，GAMES101 关于光场渲染、材质属性、色彩物理与人类感知的完整知识图景宣告完美闭环！
