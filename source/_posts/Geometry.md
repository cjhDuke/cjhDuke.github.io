---
title: "Geometry"
description: "此为games101系列课程第十讲的笔记，主要记录了有关Geometry的知识"
date: "2026-12-06"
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
  - Geometry
  - SDF
---

# Geometry

首先我们要知道一个几何体是如何被表示出来的。对于这个表示方法我们一般有两种，一个是隐式表示，一个是显示表示。

## Implicit Representation

所谓隐式表示简单而言就是写一个方程，只要某个点满足这个方程，那么这个点就在这个几何体上。

![](Geometry/implicit representation.png)

更简单而言只要$f(x,y,z)=0$那么这个点就在这个几何体上。例如三维空间中的一个球体$x^2 + y^2 + z^2 = 1$只要所取的点满足这个方程，那么这个点就在这个球上。如果得出的结果不为零，那么则在其他位置，一般来说大于零时在几何体外，小于零时在几何体内。

## Explicit Representation

显然用隐式表达对于一些几何体会非常困难。故我们引出显示表达。这种表示方式简单而言就是直接告诉计算机点在哪。我们可以直接储存点的坐标或者给出一个映射函数，只要输入一定的值就能通过映射生成坐标。

![](Geometry/explicit representation.png)

例如之前的球体表示方式，我们现在可以直接使用：
$$
f(u,v)=
\begin{bmatrix}
\sin u \cos v \cr
\sin u \sin v \cr
\cos v
\end{bmatrix}
$$

## Constructive Solid Geometry

对于一些较为复杂的几何体我们如果仅仅使用一个式子去表达会很复杂，此时我们可以将这种几何体拆分为简单几何体的组合，是简单几何体通过做例如交并补等运算最终组合出来的。

![](Geometry/csg.png)

## Distance Function

普通的隐式表达告诉了我们某个点是否满足条件，而SDF却告诉了我们这个点距离物体边界有多远。

![](Geometry/sdf.png)

例如我们现在有一个正方体其边界位于$\frac{1}{3}$处，我们需要做一个动画让其位移到$\frac{2}{3}$处。若只是简单的进行线性插值我们最终得到的只是在$\frac{1}{3}$到$\frac{2}{3}$的一个模糊区域，并不满足我们边界移动的条件。

但我们可以采用sdf。对于$A$状态我们可以写出其边界表达式$SDF(A)=x-\frac{1}{3}$，同理$SDF(B)=x-\frac{2}{3}$。之后我们再对他们的边界进行插值运算。
$$
f_t(x,y)=(1-t)f_A(x,y)+tf_B(x,y)
$$
例如对于中间状态$t=0.5$举例：
$$
\begin{aligned}
f_{0.5} &= (1-0.5)f_A(x,y)+0.5f_B(x,y) \cr
		&= 0.5(x-\frac{1}{3}) + 0.5(x-\frac{2}{3}) \cr
		&= x-\frac{1}{2}
\end{aligned}
$$
显然我们就可以计算得到中间状态的边界表达式了。

## Level Set

如果一个几何体过于复杂，很难写出其对应的解析函数，我们还可以在空间中建立网格，在每个网格位置存储一个标量值，再通过插值寻找函数值等于某个常数的位置。

![](Geometry/level set.png)

## Fractal

利用数学规则不断递归或者迭代，生成具有复杂细节的几何形状，许多分形具有自相似性。

![](Geometry/fractal.png)

