---
title: Animation
published: 2026-12-22T00:00:00.000Z
updated: 2026-12-22T00:00:00.000Z
description: 此为 games101 系列课程第二十一、二十二讲的合并精选笔记，聚焦动画与物理模拟的核心重点，包括关键帧插值、质点弹簧系统、粒子系统、正/逆向运动学与绑定、ODE 数值积分方法（欧拉法、中点法、隐式欧拉、RK4、Verlet）以及刚体与流体模拟。
category: 计算机图形学
tags:
  - 计算机图形学
  - Animation
  - Mass-Spring
  - Kinematics
  - ODE
  - Fluid Simulation
  - GAMES101
draft: false
---

# Animation

## Keyframe Animation
- **核心思想**：由主画师制作关键帧（Keyframes），计算机/助手生成中间帧（Tweening）。把每一帧看作一个参数向量，本质上是对各个参数随时间做插值。
- 线性插值往往生硬不平滑，因此常用**样条曲线（Splines）**进行平滑可控的插值。
![关键帧线性插值与样条插值对比](./keyframe_interpolation.png)

## Physical Simulation: Mass-Spring System
- **基础胡克定律与非零原长弹簧**：
  - 理想零原长弹簧：$\mathbf{f}_{a \to b} = k_s (\mathbf{b} - \mathbf{a})$，$\mathbf{f}_{b \to a} = -\mathbf{f}_{a \to b}$。
  - 有原长 $l$ 的弹簧：
    $$
    \mathbf{f}_{a \to b} = k_s \frac{\mathbf{b} - \mathbf{a}}{\|\mathbf{b} - \mathbf{a}\|} (\|\mathbf{b} - \mathbf{a}\| - l)
    $$
![有原长的质点弹簧受力示意](./mass_spring_damping.png)
- **阻尼（Damping）与能量耗散**：
  - 仅靠弹簧力会永不停歇地振动，因此需要阻尼。
  - 简单速度阻尼 $\mathbf{f} = -k_d \dot{\mathbf{b}}$ 的问题：会连带阻尼整个系统的平动（比如布料自由下落也会被莫名减速）。
  - **内部阻尼（Internal Damping）**：只阻尼沿弹簧连线方向的**相对速度**（用点乘投影到弹簧方向单位向量上）：
    $$
    \mathbf{f}_b = -k_d \frac{\mathbf{b} - \mathbf{a}}{\|\mathbf{b} - \mathbf{a}\|} \left( (\dot{\mathbf{b}} - \dot{\mathbf{a}}) \cdot \frac{\mathbf{b} - \mathbf{a}}{\|\mathbf{b} - \mathbf{a}\|} \right)
    $$
- **弹簧拓扑结构与布料模拟**：
  - 仅用横纵网格弹簧：无法抵抗**切变（Shearing）**和**面外弯曲（Out-of-plane Bending）**。
  - 改进：加入**双向对角线弹簧**抵抗切变（消除方向各向异性偏差），再加入**隔点跳连的弱弹簧**抵抗面外弯曲。
![布料模拟中的抗切变与抗弯曲弹簧结构](./spring_cloth_structures.png)

## Particle Systems
- 用大量粒子建模动态系统（烟雾、水流、星系、鸟群 Boids 等）。
- 每帧核心循环：创建新粒子（可选）→ 计算每个粒子的受力（引力/斥力、阻尼、碰撞等）→ 更新粒子速度与位置 → 移除死亡粒子 → 渲染。

## Kinematics, Rigging & Motion Capture

### Forward Kinematics
- 骨骼以树状层级组织（关节类型如 Pin 1D、Ball 2D、Prismatic 平移）。
- 给定各关节角度 $\theta_1, \theta_2$，直接推算末端执行器（End-effector）位置 $\mathbf{p}$：实现简单、控制直接，但动画师调动作不够直观。
![两段机械臂的正向运动学](./forward_kinematics.png)

### Inverse Kinematics
- 给定末端目标位置 $\mathbf{p}$，反求各关节角度。
- 两大难点：**多解（Multiple solutions）**与**无解（超出可达范围）**。一般 N 关节问题通过定义目标误差并使用数值优化（梯度下降、牛顿法等）求解。
![逆向运动学的多解问题](./inverse_kinematics_hard.png)

### Rigging、Blend Shapes 与 Motion Capture
- **Rigging（绑定）**：在模型上提供高层控制点，像操纵提线木偶一样快速调整姿势与形变。
- **Blend Shapes（混合变形）**：不依赖骨骼，直接对一组基础网格（如不同面部表情）的顶点位置做线性加权插值，并用样条控制权重随时间变化。
![Blend Shapes 面部混合变形示例](./rigging_blendshapes.png)
- **Motion Capture（动作捕捉）**：数据驱动（如光学动捕通过多相机三角测量标记点），高效逼真但设备昂贵、后期调整难，且面部动画容易陷入**恐怖谷效应（Uncanny Valley）**。

## Single Particle Simulation & ODE 数值积分
- 将单粒子在速度场中的运动建模为一阶常微分方程（ODE）初值问题：$\dot{\mathbf{x}} = \mathbf{v}(\mathbf{x}, t)$。
![速度场中的粒子轨迹数值积分](./vector_field_ode.png)

### Explicit / Forward Euler（显式欧拉法）
- 公式：
  $$
  \mathbf{x}^{t+\Delta t} = \mathbf{x}^t + \Delta t \dot{\mathbf{x}}^t, \quad \dot{\mathbf{x}}^{t+\Delta t} = \dot{\mathbf{x}}^t + \Delta t \ddot{\mathbf{x}}^t
  $$
- 两大严重问题：**不准确**（误差不断累积，圆周运动变成向外发散的螺旋线）与**不稳定**（步长 $\Delta t$ 稍大就会剧烈震荡发散，直接“爆炸”）。
![显式欧拉法的误差累积与不稳定发散](./euler_errors_instability.png)

### 解决不稳定的经典方法
1. **中点法（Midpoint Method）**：先走半步显式欧拉到达中点 $\mathbf{x}_{\text{mid}} = \mathbf{x}(t) + \frac{\Delta t}{2}\mathbf{v}(\mathbf{x}(t), t)$，再取中点处的速度走完整一步 $\mathbf{x}(t+\Delta t) = \mathbf{x}(t) + \Delta t \cdot \mathbf{v}(\mathbf{x}_{\text{mid}}, t)$。
   ![中点法三步几何示意](./midpoint_method.png)
2. **改进欧拉（Modified Euler）**：用当前步起点与终点的平均速度更新位置：
   $$
   \mathbf{x}^{t+\Delta t} = \mathbf{x}^t + \frac{\Delta t}{2}(\dot{\mathbf{x}}^t + \dot{\mathbf{x}}^{t+\Delta t})
   $$
3. **自适应步长（Adaptive Step Size）**：对比走 1 步 $\Delta t$ 与走 2 步 $\Delta t / 2$ 的结果误差，若误差超阈值则减半步长重试。
4. **隐式欧拉法（Implicit / Backward Euler）**：使用**下一时刻**的导数更新当前步：
   $$
   \mathbf{x}^{t+\Delta t} = \mathbf{x}^t + \Delta t \dot{\mathbf{x}}^{t+\Delta t}, \quad \dot{\mathbf{x}}^{t+\Delta t} = \dot{\mathbf{x}}^t + \Delta t \ddot{\mathbf{x}}^{t+\Delta t}
   $$
   - 需解非线性方程（如牛顿法），计算开销大，但稳定性极佳。
   - 稳定性量化（阶数）：隐式欧拉局部截断误差 $O(h^2)$，全局累计误差 $O(h)$，称为**一阶方法**（步长减半，总误差减半）。
5. **Runge-Kutta（RK4）**：极其常用的**四阶**高阶 ODE 求解器，擅长处理非线性问题：
   $$
   y_{n+1} = y_n + \frac{1}{6}h(k_1 + 2k_2 + 2k_3 + k_4)
   $$
   其中：
   $$
   k_1 = f(t_n, y_n), \quad k_2 = f\left(t_n + \frac{h}{2}, y_n + h\frac{k_1}{2}\right), \quad k_3 = f\left(t_n + \frac{h}{2}, y_n + h\frac{k_2}{2}\right), \quad k_4 = f(t_n + h, y_n + hk_3)
   $$
6. **Position-Based / Verlet Integration（基于位置的方法）**：先用改进欧拉更新位置，再直接对粒子位置施加约束（如强行拉回弹簧原长）以防发散，再反推更新速度。非严格物理守恒，但快速、稳定、可控，广泛用于游戏与实时模拟。

## Rigid Body & Fluid Simulation
- **刚体模拟（Rigid Body）**：在单粒子状态 $(X, \dot{X})$ 的基础上，增加旋转角度 $\theta$、角速度 $\omega$、外力矩 $\tau$ 与转动惯量 $I$ 进行联合积分。
- **流体模拟（Fluid Simulation）**：
  - **基于位置的流体（PBF）**：将水视为大量不可压缩的刚体微球；若某处密度偏离静态密度，通过梯度下降微调粒子位置恢复密度均匀。
  - **两大核心视角**：
    - **拉格朗日法（Lagrangian，质点法）**：跟着每个粒子走，记录随粒子运动的属性变化。
    - **欧拉法（Eulerian，网格法）**：把空间划分成固定网格，观察每个固定网格点上流体属性随时间的变化。
![拉格朗日质点法与欧拉网格法对比](./eulerian_vs_lagrangian.png)
  - **材质点法（MPM, Material Point Method）**：融合两者优势的混合方法——粒子携带材质属性（拉格朗日），传输到背景网格上做数值积分与受力更新（欧拉），再插值回粒子（适合雪、泥、弹塑性体等复杂模拟）。