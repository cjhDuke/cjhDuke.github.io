---
title: Materials and Appearances
published: 2026-12-16T00:00:00.000Z
updated: 2026-12-16T00:00:00.000Z
description: 此为games101系列课程第十七讲的笔记，主要记录了有关材质与外观（Materials and Appearances）的知识，包括BRDF定义、漫反射、镜面反射与折射、菲涅尔项、微面元模型、各向异性材质以及BRDF测量
category: 计算机图形学
tags:
  - Materials
  - BRDF
  - BSDF
  - Fresnel
  - Microfacet
  - Anisotropic
  - 计算机图形学
  - GAMES101
draft: false
---

# Materials and Appearances

前面我们已经学习了光线追踪与渲染方程，知道了光线在场景中是如何传播。但一个物体最终看起来像塑料、金属、木头还是玻璃，除了几何形状之外，很大程度上取决于它的**材质（Material）**。在计算机图形学中，有一个极其核心的等式：

$$
\text{Material} \equiv \text{BRDF}
$$

也就是说，给定一个材质，本质上就是给定它的**双向反射分布函数（Bidirectional Reflectance Distribution Function, BRDF）**。

![自然界中的各种材质外观](./natural_materials.png)

---

## Diffuse / Lambertian Material

在现实世界中，许多物体（如石膏、木头、未经抛光的塑料）表面看起来非常均匀，各个方向反射的亮度几乎一致，这种现象被称为**理想漫反射（Diffuse Reflection）**或 **Lambertian 反射**。

![漫反射球体渲染示例](./diffuse_sphere.png)

当我们假设光线照到漫反射表面时，能量被均匀地散射到上方的整个半球中，其 BRDF 是一个常数：

$$
f_r = \text{const}
$$

为了求出这个常数，我们需要利用能量守恒定律。假设辐照度（Irradiance）为 $E$ 均匀打在表面上，总接收能量为 $\int_{\Omega} dE = E$。而表面反射出去的总能量（Radiosity $B$）为：

$$
B = \int_{\Omega^+} L_o(\omega_o) \cos\theta_o d\omega_o
$$

结合渲染方程中的 BRDF 定义：

$$
L_o(\omega_o) = \int_{\Omega^+} f_r L_i(\omega_i) \cos\theta_i d\omega_i
$$

对于均匀入射光 $L_i$ 和常数 BRDF $f_r$：

$$
B = f_r L_i \int_{0}^{2\pi} \int_{0}^{\pi/2} \cos\theta \sin\theta d\theta d\phi = \pi f_r L_i
$$

由于反射能量不能超过吸收的能量（假设反照率为 $\rho \in [0, 1]$），$\pi f_r = \rho$，因此漫反射 BRDF 为：

$$
f_r = \frac{\rho}{\pi}
$$

![不同反照率漫反射对比](./diffuse_comparison.png)

---

## Glossy & Ideal Reflective / Refractive Material (BSDF)

除了纯漫反射外，生活中还有许多半光滑或光滑的材质，比如抛光的金属、涂漆的木制品、水面和玻璃。

- **Glossy（光泽材质）**：介于完全漫反射和理想镜面之间，光线会在一定范围内发生定向散射（如塑料表面、油漆）。
- **Specular（镜面/折射材质）**：光线沿特定方向完美反射或折射（如镜子、清水、纯净玻璃）。

![光泽材质球体渲染](./glossy_sphere.png)

![光泽金属与塑料外观对比](./glossy_metals.png)

![折射球体与光线透射](./refractive_sphere.png)

![水面与玻璃界面的光线行为](./water_interface.png)

![玻璃与空气的折射现象](./glass_interface.png)

在图形学中，我们通常将处理反射与折射的统一框架称为 **BSDF（Bidirectional Scattering Distribution Function）**，它包含了 BRDF（反射）和 BTDF（透射）。

---

## Perfect Specular Reflection & Refraction

对于理想的镜面反射和折射，光线的出射方向是完全由入射方向和表面法线决定的。

### 1. 完美镜面反射（Perfect Specular Reflection）

当光线以入射方向 $\omega_i$ 打在镜面上时，反射方向 $\omega_o$ 满足入射角等于反射角，且都在法线 $\vec{n}$ 的同一平面内。

![湖面完美镜面反射示例](./lake_reflection.png)

![完美镜面反射光路图](./perfect_specular_reflection.png)

利用向量几何，可以推导出反射方向公式：

$$
\omega_o = -\omega_i + 2(\omega_i \cdot \vec{n})\vec{n}
$$

### 2. 斯涅尔定律与折射（Snell's Law & Refraction）

当光线穿过两种不同折射率的介质分界面时（折射率分别为 $\eta_i$ 和 $\eta_t$），会发生偏折，满足**斯涅尔定律（Snell's Law）**：

$$
\eta_i \sin\theta_i = \eta_t \sin\theta_t
$$

![斯涅尔折射光路图](./snells_law_refraction.png)

当光从光密介质射向光疏介质（$\eta_i > \eta_t$）且入射角大于临界角时，会发生**全反射（Total Internal Reflection）**。从水下往上看，会看到著名的**斯涅尔之窗（Snell's Window）**。

![水下仰望的斯涅尔之窗](./snells_window.jpg)

---

## Fresnel Reflection / Term

你一定在生活中注意到过：当你垂直俯视水面时，能看到水底的石子；但当你的视线平行于水面（掠射角 Grazing Angle）看过去时，水面几乎变成了一面镜子。这就是**菲涅尔效应（Fresnel Effect）**。

反射率随入射角变化的规律由**菲涅尔方程（Fresnel Equations）**精确描述，它区分了电解质（Dielectric，如玻璃、水）和导体（Conductor，如金属）。

![电解质菲涅尔反射特性](./fresnel_dielectric.jpg)

![导体菲涅尔反射特性](./fresnel_conductor.jpg)

在实时渲染和离线渲染中，为了避免复杂的复数菲涅尔计算，通常使用 **Schlick 近似公式**：

$$
R(\theta) = R_0 + (1 - R_0)(1 - \cos\theta)^5
$$

其中 $R_0$ 是垂直入射时的反射率（Reflectance at normal incidence）：

$$
R_0 = \left( \frac{\eta_1 - \eta_2}{\eta_1 + \eta_2} \right)^2
$$

---

## Microfacet Material

宏观上看起来很粗糙的物体（如砂纸、月球表面、布料），在微观尺度下其实是由无数个微小的、完美的镜面小平面（Microfacets）组成的。这就是**微面元理论（Microfacet Theory）**。

![从太空俯瞰微观粗糙的地球表面](./microfacet_earth.jpg)

![微面元理论核心思想示意图](./microfacet_theory.png)

通过统计学方法，完整的 Microfacet BRDF 公式可以写为：

$$
f(\mathbf{i}, \mathbf{o}) = \frac{F(\mathbf{i}, \mathbf{h}) G(\mathbf{i}, \mathbf{o}, \mathbf{h}) D(\mathbf{h})}{4(\mathbf{n}, \mathbf{i})(\mathbf{n}, \mathbf{o})}
$$

其中包含三个核心项（统称为 Cook-Torrance BRDF）：

1. **$D(\mathbf{h})$（Normal Distribution Function, NDF）**：法线分布函数，描述微面元法线朝向半程向量 $\mathbf{h}$ 的密集程度（决定了高光的尖锐或模糊程度）。
2. **$G(\mathbf{i}, \mathbf{o}, \mathbf{h})$（Geometry Term / Masking-Shadowing）**：几何遮蔽项，描述微面元之间的相互遮挡与自影现象（在掠射角尤为重要）。
3. **$F(\mathbf{i}, \mathbf{h})$（Fresnel Term）**：菲涅尔项，决定微面元在此入射角下的反射能量比例。

![微面元法线分布与高光形态关系](./microfacet_distribution.png)

![各种材质与微面元渲染实例](./microfacet_examples.png)

---

## Isotropic / Anisotropic Materials (BRDFs)

根据微面元的排列方式，材质还可以分为**各向同性（Isotropic）**和**各向异性（Anisotropic）**。

- **各向同性**：微面元方向在表面上随机且均匀分布，旋转表面外观不变（如普通塑料、纸张）。
- **各向异性**：微面元沿着某个特定方向（如拉丝、微沟槽）排列，旋转表面会产生方向性的高光延伸（如电梯拉丝金属、锅底、缎子）。

![电梯表面各向异性拉丝金属](./anisotropic_elevator.jpg)

![各向异性 BRDF 对比与高光拉伸](./anisotropic_brdf_demo.png)

![厨房抛光平底锅的各向异性纹理](./brushed_pan.png)

![天鹅绒与织物复杂 BRDF 表现](./velvet_brdf.png)

对于各向同性材质，BRDF 可以简化为只与方位角差 $|\phi_r - \phi_i|$ 有关；而各向异性材质则必须完整考虑绝对方位角 $\phi_i$ 和 $\phi_o$。

---

## Properties of BRDFs

一个物理上合理的（Physically Plausible）BRDF 必须具备以下四个基本性质：

1. **非负性（Non-negativity）**：

   $$
   f_r(\omega_i, \omega_o) \ge 0
   $$

2. **线性叠加性（Linearity）**：材质可以通过多种不同 BRDF 按比例线性组合。

3. **亥姆霍兹互换性（Helmholtz Reciprocity）**：光路可逆，输入与输出方向互换不改变 BRDF 值：

   $$
   f_r(\omega_i, \omega_o) = f_r(\omega_o, \omega_i)
   $$

4. **能量守恒（Conservation of Energy）**：反射出的总能量不能超过入射总能量：

   $$
   \int_{\Omega^+} f_r(\omega_i, \omega_o) \cos\theta_o d\omega_o \le 1 \quad (\forall \omega_i)
   $$

---

## Measuring & Representing BRDFs

为了在电影和工业界中精确还原真实世界的材质，我们需要对真实物体进行实测。

测量设备被称为**球面测角反射仪（Gonioreflectometer）**，它通过机械臂或相机阵列从各个角度向样品发射光并测量反射光强度。

![球面测角反射仪工作原理](./gonioreflectometer.png)

![MERL 实测 BRDF 数据库表格与切片](./measured_brdf_table.png)

由于 BRDF 是一个四维函数（$\theta_i, \phi_i, \theta_o, \phi_o$），通过利用各向同性和亥姆霍兹互换性，可以将维度压缩，并采用高维表格（如 MERL BRDF Database）或基函数拟合（如 Spherical Harmonics / Wavelets）进行高效存储与采样。
