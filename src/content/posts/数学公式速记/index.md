---
title: 数学公式速记
published: 2026-07-23T00:00:00.000Z
updated: 2026-10-25T00:00:00.000Z
description: 汇总考研数学常用公式与结论。
category: 数学
tags:
  - 考研数学
  - 笔记
draft: false
---



#  数学公式速记

## 常用等价无穷小$(x \to 0)$

1. $\sin x \sim x$
2. $\tan x \sim x$
3. $\arcsin x \sim x$
4. $\arctan x \sim x$
5. $\ln(1+x) \sim x$
6. $e^x-1 \sim x$
7. $a^x-1 \sim x \ln a$
8. $1- \cos x \sim \frac{1}{2} x^2$
9. $(1+x)^a -1 \sim ax$
10. $\ln(x+ \sqrt{1+x^2}) \sim x$
11. $1- (\cos x)^a \sim \frac{1}{2} a x^2 , a \neq 0$ 
12. $x-\sin x \sim \frac{x^3}{6}$
13. $\arcsin x - x \sim \frac{x^3}{6}$
14. $\tan x - x \sim \frac{x^3}{3}$
15. $x - \arctan x \sim \frac{x^3}{3}$
16. $\ln(1+x)-x \sim -\frac{1}{2} x^2$
17. $(1+x)^{\frac{1}{x}} -e \sim - \frac{e}{2}x (x \to 0^+)$

## 常用结论1

$当 x \to +\infty 时，有 \ln ^\alpha x \ll x^ \beta \ll a^x，其中 \alpha ，\beta > 0，a>1$

$当 n \to \infty ，有\ln ^\alpha \ll n^\beta \ll a^n \ll n! \ll n^n，其中 \alpha ，\beta >0， a>1$

## 泰勒展开

$$
f(x)=\sum_{n=0}^{\infty} \frac{f^{(n)}(0)}{n!} x^n=f(0) + f'(0)x + \frac{f''(0)}{2!}x^2 + \cdots + \frac{f^{(n)}(0)}{n!} x^n + o(x^n)
$$

1. $\displaystyle \sin x = \sum_{n=0}^{\infty} (-1)^n \frac{x^{2n+1}}{(2n+1)!} = x - \frac{x^3}{3!} + o(x^3)$
2. $\displaystyle \cos x = \sum_{n=0}^{\infty} (-1)^n \frac{x^{2n}}{(2n)!} = 1 - \frac{x^2}{2!} + \frac{x^4}{4!} +o(x^4)$
3. $\arcsin x = x + \frac{x^3}{3!} + o(x^3)$
4. $\tan x = x + \frac{x^3}{3} + o(x^3)$
5. $\arctan x = x - \frac{x^3}{3} + o(x^3)$
6. $\displaystyle \ln(1+x) =\sum_{n=1}^{\infty} (-1)^{n-1} \frac{x^n}{n} = x - \frac{x^2}{2} + \frac{x^3}{3} + o(x^3)$
7. $\displaystyle e^x =\sum_{n=0}^{\infty} \frac{x^n}{n!}= 1+x+\frac{x^2}{2!} + \frac{x^3}{3!} + o(x^3)$
8. $(1+x)^\alpha = 1+ \alpha x +\frac{\alpha (\alpha -1) x^2}{2!} +o(x^2)$
9. $\displaystyle \frac{1}{1+x} = \sum_{n=0}^{\infty} (-1)^n x^n = 1-x+x^2 - x^3 +\cdots +(-1)^n x^n , -1<x<1$
10. $\displaystyle \frac{1}{1-x} = \sum_{n=0}^{\infty} x^n = 1+ x + x^2 + x^3 + \cdots + x^n, -1<x<1$

## 常见数列前$n$项的和

1. $\displaystyle \sum_{k=1}^n k = 1+2+3+ \cdots +n = \frac{n(n+1)}{2}$
2. $\displaystyle \sum_{k=1}^{n} k^2 = 1^2+ 2^2 +3^2 + \cdots + n^2 = \frac{n(n+1)(2n+1)}{6}$
3. $\displaystyle \sum_{k=1}^{n} \frac{1}{k(k+1)} = \frac{1}{1\times2}+\frac{1}{2\times3}+ \cdots + \frac{1}{n\times(n+1)} = \frac{n}{n+1} \qquad \lim_{n\to \infty} \sum_{k=1}^{n} \frac{1}{k(k+1)} = \lim_{n \to \infty} \frac{n}{n+1} =1$

## 海涅定理（归结原则）

有时在求数列极限时直接不方便求，那么可以想到洛必达法则、泰勒展开等，但是这些公式只存在于函数当中，由于数列是离散的故无法求。此时我们可以将数列理解为下标为整数的函数，将数列极限与函数极限联系起来，这便是海涅定理。以下是定义解释：

设$f(x)$在$\overset{\circ}{U}(x_0,\delta)$内有定义，则$\displaystyle \lim_{x \to x_0} f(x) = A$存在$\Leftrightarrow$对任何$\overset{\circ}{U}(x_0,\delta)$内以$x_0$为极限的数列${x_0}(x_n \neq x_0)$，极限$\displaystyle \lim_{n \to \infty} f(x_n) = A$

以下有一些常用实例：

1. 当$x \to 0$时，取$x_n = \frac{1}{n}$，即若$\displaystyle \lim_{x \to 0} f(x) =A$，则$\displaystyle \lim_{n \to \infty} f \left(\frac{1}{n} \right) =A$
2. 当$x \to +\infty$时，取$x_n = n$，即若$\displaystyle \lim_{x \to +\infty} f(x) =A$，则$\displaystyle \lim_{n \to \infty} f (n) =A$
3. 当$x_n \to a$时，取$x_n \neq a$，即若$\displaystyle \lim_{x \to a} f(x) =A$，则$\displaystyle \lim_{n \to \infty} f(x_n) =A$

## 常用结论2

若有一个函数$f(x,y)= \begin{cases} xy, & xy \neq 0 \cr x, & y=0 \cr y, & x=0 \end{cases}$，那么其函数值一定小于等于各分段表达式绝对值相加，即$f(x,y) \leq |xy| +|x| +|y|$

## 重要不等式

1. 设$a,b$均为实数，那么有$a. |a \pm b| \leq ||a| + |b|| \quad b.|a-b| \geq ||a|-|b||$。

   以上不等式$a.$也可以推广为$n$个实数的情形，即
   $$
   |a_1 \pm a_2 \pm a_3 \pm \cdots \pm a_n| \leq |a_1| + |a_2| + |a_3| + \cdots + |a_n|
   $$

2. $a. \sqrt{ab} \leq \frac{a+b}{2} \leq \sqrt{ \frac{a^2 + b^2}{2}} \quad (a,b \geq 0).$

   $b. |ab| \leq \frac{a^2 + b^2}{2}$

   $c. \sqrt[3]{abc} \leq \frac{a+b+c}{3} \leq \sqrt{ \frac{a^2 + b^2 + c^2}{3}}\quad(a,b,c \geq 0)$

3. 设$a \geq b \geq 0$，则$\begin{cases} a^m \geq b^m, & m>0 \cr a^m \leq b^m, & m<0 \end{cases}$

4. 若$0<a<x<b,0<c<y<d$，则$\frac{c}{b} < \frac{y}{x} <\frac{d}{a}.$

5. $\sin x<x<\tan x \left(0<x< \frac{\pi}{2}\right).$

6. $\sin x < x \quad (x>0).$

7. 当$0<x<\frac{\pi}{4}$时，$x<\tan x<\frac{4}{\pi} x.$

8. 当$0<x<\frac{\pi}{2}$时，$\sin x > \frac{2}{\pi} x.$

9. $\arctan x \leq x \leq \arcsin x(0 \leq x \leq 1).$

10. $e^x \geq x+1$

11. $x-1 \geq \ln x \quad(x > 0)$

12. $\frac{1}{1+x} < \ln \left(1+ \frac{1}{x} \right) < \frac{1}{x}(x>0)$

    $\frac{x}{1+x} < \ln \left(1+ x \right) < x(x>0)$

## 压缩映射原理

### 原理一

对数列$\{x_n\}$，若存在常数$k(0<k<1)$，使得$|x_{n+1} -a| \leq k|x_n-a|,n=1,2, \cdots ,$则$\{x_n\}$收敛于$a$.

### 原理二

对数列$\{x_n\}$，若$x_{n+1}=f(x_n),n=1,2,\cdots, f(x)$可导，$a$是$f(x)=x$的唯一解，且对任意$x\in \mathbb{R}$，有$|f'(x)|\leq k<1$，则$\{x_n\}$收敛于$a.$

##  常用结论3（绝对值与可导性的关系）

若$f(x)$在$x=a$处连续，同时$F(x)=f(x)|x-a|$，则$f(a)=0$，是$F(x)$在$x=a$处可导的充分必要条件。

## 常用结论4（绝对值的可导性）

1. 若$\begin{cases} f(x)\text{ 在 }x_0\text{ 处可导} \cr f(x_0)=0 \cr f^{\prime}(x_0) \neq 0\ (\text{可测变化率}) \end{cases}$，则$|f(x)|$在$x_0$处不可导。
2. 若$\begin{cases} f(x)\text{ 在 }x_0\text{ 处可导} \cr f(x_0) \neq 0 \end{cases}$，则$|f(x)|$在$x_0$处可导。

## 反函数的导数

### 反函数的一阶导数

设$y=f(x)$为单调、可导的函数，且$f'(x) \neq 0$，则存在反函数$x= \varphi (y)$，且$\frac{dx}{dy}=\frac{1}{\frac{dy}{dx}}$，即$\varphi'(y)=\frac{1}{f'(x)}$.

### 反函数的二阶导数

在$y=f(x)$单调，且二阶可导的情况下，若$f'(x) \neq 0$，则存在反函数$x= \varphi (y)$，记$f'(x)=y'_x$，$\varphi'(y)=x'_y$，则有

- $y''_ {xx}=-\frac{x''_ {yy}}{(x'_ y)^3}$
- $x''_ {yy}=-\frac{y''_ {xx}}{(y'_ x)^3}$

## 极值点的判断

### 必要条件

设$f(x)$在$x=x_0$处可导，且在点$x_0$处取得极值，则必有$f'(x_0)=0$.

### 第一充分条件

设$f(x)$在$x=x_0$处连续，且在$x_0$的某去心邻域$\overset{\circ}{U}(x_0,\delta)(\delta>0)$内可导.

1. 若$x \in (x_0 - \delta, x_0)$时，$f'(x)<0$，而$x \in (x_0,x_0 + \delta)$时，$f'(x)>0$，则$f(x)$在$x=x_0$处取得极小值.
2. 若$x \in (x_0 - \delta, x_0)$时，$f'(x)>0$，而$x \in (x_0,x_0 + \delta)$时，$f'(x)<0$，则$f(x)$在$x=x_0$处取得极大值.
3. 若$f'(x)$在$(x_0 - \delta, x_0)$和$(x_0, x_0 + \delta)$内不变号，则点$x_0$不是极值点.

### 第二充分条件

设$f(x)$在$x=x_0$处二阶可导，且$f'(x_0)=0，f''(x_0) \neq 0$.

1. 若$f''(x_0)<0$，则$f(x)$在$x_0$处取得极大值.
2. 若$f''(x_0)>0$，则$f(x)$在$x_0$处取得极小值.

### 第三充分条件

设$f(x)$在$x=x_0$处$n$阶可导，且$f^{(m)}(x_0)=0(m=1,2, \cdots , n-1)，f^{(n)}(x_0) \neq 0 (n \geq 2)$，则

1. 当$n$为偶数且$f^{(n)}(x_0)<0$时，$f(x)$在$x_0$处取得极大值.
2. 当$n$为偶数且$f^{(n)}(x_0)>0$时，$f(x)$在$x_0$处取得极小值.

## 拐点的判断

### 必要条件

设$f''(x_0)$存在，且点$(x_0,f(x_0))$为曲线的拐点，则$f''(x_0)=0$.

### 第一充分条件

设$f(x)$在点$x=x_0$处连续，在点$x=x_0$的某去心邻域$\overset{\circ}{U}(x_0,\delta)$内二阶导数存在，且在该点的左、右邻域内$f''(x)$变号，则点$(x_0,f(x_0))$为曲线的__拐点__.

### 第二充分条件

设$f(x)$在$x=x_0$处三阶可导，且$f''(x_0)=0，f'''(x_0) \neq 0$，则点$(x_0,f(x_0))$为曲线的拐点.

### 第三充分条件

设$f(x)$在$x_0$处$n$阶可导，且$f^{(m)}(x_0)=0(m=2,\cdots,n-1), f^{(n)}(x_0) \neq 0(n \geq 3)$，则当$n$为奇数时，点$(x_0,f(x_0))$为曲线的拐点.

## 极值点和拐点的重要结论

1. 曲线的可导点不可同时为极值点和拐点；曲线的不可导点可同时为极值点和拐点.

2. 设多项式函数$f(x)=(x-a)^n g(x)(n>1)$，且$g(a) \neq 0$，则当$n$为偶数时，$x=a$是$f(x)$的极值点；当$n$为奇数时，点$(a,0)$是曲线$f(x)$的拐点.

3. 设多项式函数$f(x)=(x-a_1)^{n_1} (x-a_2)^{n_2} \cdots (x-a_k)^{n_k}$，其中$n_i$是正整数，$a_i$是实数且$a_i$两两不等，$i=1,2, \cdots ,k$.

   记$k_1$为$n_i=1$的个数，$k_2$为$n_i>1$且$n_i$为偶数的个数，$k_3$为$n_i>1$且$n_i$为奇数的个数，则$f(x)$的极值点个数为$k_1+2k_2+k_3-1$，拐点的个数为$k_1+2k_2+3k_3-2$.

## 函数对称性判断

1. 若$F(x,y)=F(2T-x,y)$或$F(T+x,y)=F(T-x,y)$，则$y=f(x)$关于$x=T$对称.
2. 若$F(x,y)=F(x,2T-y)$或$F(x,T+y)=F(x,T-y)$，则$y=f(x)$关于$y=T$对称.
3. 若$F(a+x,y)=F(a-x,-y)$，则$y=T$关于$(a,0)$点dui'ch

## 常见平面曲线

### 1. 心形线（外摆线的一种）

![心形线的四种形式](./cardioid.svg)

设$a>0$，心形线的常见极坐标方程为

$$
\begin{gathered}
(a)  r=a(1-\cos\theta),\qquad (b)  r=a(1+\cos\theta),\cr
(c)  r=a(1-\sin\theta),\qquad (d)  r=a(1+\sin\theta),\cr
0\leq\theta<2\pi.
\end{gathered}
$$

### 2. 星形线（内摆线的一种）

![星形线](./astroid.svg)

设$a>0$，星形线可以表示为

$$
\begin{cases}
x=a\cos^3 t,\cr
y=a\sin^3 t,
\end{cases}
\qquad \text{或}\qquad x^{\frac{2}{3}}+y^{\frac{2}{3}}=a^{\frac{2}{3}}.
$$

### 3. 摆线（平摆线）

![摆线（平摆线）](./cycloid.svg)

设$a>0$，圆沿$x$轴正方向滚动时，圆周上一点的轨迹为平摆线，其参数方程为

$$
\begin{cases}
x=a(t-\sin t),\cr
y=a(1-\cos t),
\end{cases}
\qquad t\in\mathbb{R}.
$$

## 曲率

若我们分别用$k$和$R$来表示一个函数在某点的曲率和曲率半径，则有以下公式：
$$
k= \frac{|y''|}{(1+(y')^2)^{\frac{3}{2}}}
$$

$$
R=\frac{1}{k}=\frac{(1+(y')^2)^{\frac{3}{2}}}{|y''|}
$$

## 常用结论5（积分，函数，导数关系）

我们常已知积分，函数，导数中的一个或多个来推导其他，此时我们可以巧妙地运用一些已知的推论来找到两者之间的关系。
$$
\int_a^b f(x) dx \leftarrow f(x) \rightarrow f'(x) \rightarrow f^{(n)}(x) (n \geq 2)
$$

- $f(x) \rightarrow \int_a^b f(x) dx$：使用定积分\积分中值定理
- $f(x) \rightarrow f'(x)$：使用拉格朗日中值定理
- $f(x) \rightarrow f^{(n)} (x)$：使用泰勒公式

## 辅助函数构造

1. 乘积求导公式逆用$(uv)'=u'v+uv'$
   - $[f^2(x)]'=2f(x)f'(x)$
   - $[f(x)f'(x)]'={[f'(x)]}^2+f(x)f''(x)$
   - $[f(x)e^{\phi (x)}]'=f'(x)e^{\phi (x)}+f(x)e^{\phi (x)} {\phi}'(x) = e^{\phi (x)} [f'(x)+f(x){\phi}'(x)]$
2. 商的求导公式逆用$(\frac{u}{v})' = \frac{u'v-uv'}{v^2}$
   - $\left[ \frac{f(x)}{x} \right]'=\frac{f'(x)x-f(x)}{x^2}$
   - $\left[ \frac{f'(x)}{f(x)} \right]' = \frac{f''(x)f(x)- [f'(x)]^2}{ {f(x)}^2 }$
   - $[\ln f(x)]' = \frac{f'(x)}{f(x)}$，故$[\ln f(x)]'' = \left[ \frac{f'(x)}{f(x)} \right]' = \frac{f''(x)f(x)-[f'(x)]^2}{ f^2(x)}$

## 常用结论6（罗尔定理及其推论）

若$f^{(n)}(x) =0$至多有$k$个根，则$f(x)=0$至多有$k+n$个根

## 常用结论7（零点定理推广）

对于任意最高阶为奇次的方程$x^{2n+1}+a_1 x^{2n} + \cdots + a_{2n} x + a_{2n+1}=0$至少有一个实根

## 常用结论8（不定积分存在定理）

1. 连续函数$f(x)$必有原函数$F(x)$
2. 含有第一类间断点和无穷间断点的函数$f(x)$在包含该间断点的区间内比没有原函数$F(x)$
3. 含有振荡间断点的函数$f(x)$无法判断是否有原函数$F(x)$

## 积分中值定理

若函数$f(x)$在区间$[a,b]$上连续，则至少存在一点$\xi \in [a,b]$，使$\int_a^b f(x) dx = f(\xi)(b-a)$

## 达布定理

$f(x)$在$[a,b]$上可导，$f'\_+(a) \neq f'\_-(b)$，则对任意介于$f'\_+(a)$与$f'\_-(b)$之间的$u$，存在$\xi \in(a,b)$，使得$f'(\xi) =u$

## 定积分精确定义

$$
\displaystyle \int_a^b f(x) dx = \lim_{n \to \infty} \sum_{i=1}^{n}f(a+ \frac{b-a}{n}i)\frac{b-a}{n}
$$

若将式中$a，b$特殊化为$0，1$这两个数，得出来的形式会更加简单：
$$
\displaystyle \int_a^b f(a) dx = \lim_{n \to \infty} \sum_{i=1}^n f(\frac{i}{n}) \frac{1}{n}
$$

## 定积分存在条件

### 充分条件

1. 若$f(x)$在$[a,b]$上连续，则$\int_a^b f(x) dx$存在
2. 若$f(x)$在$[a,b]$上单调，则$\int_a^b f(x) dx$存在
3. 若$f(x)$在$[a,b]$上有界，且只有有限个间断点，则$\int_a^b f(x) dx$存在
4. 若$f(x)$在$[a,b]$上有有限个第一类间断点，则$\int_a^b f(x) dx$存在

### 必要条件

可积函数必有界，即若定积分$\int_a^b f(x) dx$存在，则$f(x)$在$[a,b]$上必有界

## 变限积分

函数$f(x)$在$I$上连续，则函数$F(x)=\int_a^x f(x) dx$在$I$上可导且$F'(x)=f(x)$

## 常用结论9（反常积分敛散性判断）

1. $$
   \int_0^1 \frac{1}{x^p} dx \begin{cases} 收敛, 0<p<1, \cr 发散,p \geq 1 \end{cases}
   $$

2. $$
   \int_1^{+ \infty} \frac{1}{x^p} dx \begin{cases} 收敛, p>1, \cr 发散,p \leq 1 \end{cases}
   $$

## 基本积分公式

1. $\int x^k dx = \frac{1}{k+1} x^{k+1} +C , k \neq 1$

2. $\int \frac{1}{x} dx = \ln |x| + C$

3. $\int a^x dx = \frac{a^x}{\ln a} + C ,a>0 且 a \neq 1$

4. $\int \sin x dx = -\cos x + C \quad \int \cos x dx = \sin x + C$

   $\int \tan x dx = - \ln| \cos x | + C \quad \int \cot x dx = \ln| \sin x | + C$

   ==$\int \frac{dx}{\cos x} = \int \sec xdx = \ln| \sec x + \tan x| +C$==

   ==$\int \frac{dx}{\sin x} = \int \csc x dx = \ln| \csc x- \cot x| +C$==

   $\int \sec^2 x dx = \tan x +C \quad \int \csc^2 x dx = - \cot x +C$

   $\int \sec x \tan x dx = \sec x +C \quad \int \csc x \cot x dx = - \csc x + C$

5. $\int \frac{1}{a^2 + x^2} dx = \frac{1}{a} \arctan \frac{x}{a} +C(a>0)$

6. $\int \frac{1}{ \sqrt{a^2 - x^2}} dx = \arcsin \frac{x}{a} + C(a>0)$

7. $\int \frac{1}{ \sqrt{x^2+ a^2}} dx = \ln(x+ \sqrt{x^2+ a^2}) + C$

   $\int \frac{1}{x^2 - a^2} dx = \ln | x+ \sqrt{x^2 - a^2}| + C (|x|>|a|)$

8. $\int \frac{1}{x^2 - a^2} dx = \frac{1}{2a} \ln \left| \frac{x-a}{x+a} \right| + C( \int \frac{1}{a^2 -x^2} dx \frac{1}{2a} \ln \left| \frac{x+a}{x-a} \right| + C)$

9. $\int \sqrt{a^2 - x^2} dx = \frac{a^2}{2} \arcsin \frac{x}{a} + \frac{x}{2} \sqrt{a^2 - x^2} + C (a>|x| \geq 0)$

10. $\int \sin^2 x dx = \frac{x}{2} - \frac{ \sin 2x}{4} + C( \sin x = \frac{1- \cos 2x }{2})$

    $\int \cos^2 x dx = \frac{x}{2} + \frac{ \sin 2x}{4} + C( \cos^2 x = \frac{1+ \cos 2x}{2})$

## 常用换元法

1. 三角函数代换

   - $\sqrt{a^2 - x^2} \to 令 x=a \sin t, |t| < \frac{ \pi }{2}$
   - $\sqrt{a^2 + x^2} \to 令 x= a \tan t,|t|< \frac{ \pi }{2}$
   - $\sqrt{x^2 - a^2} \to \text{令 } x = a \sec t, \quad
     \begin{cases}
     0 < t < \frac{\pi}{2}, & \text{若 } x > 0, \cr
     \frac{\pi}{2} < t < \pi, & \text{若 } x < 0.
     \end{cases}$

2. 恒等变形后作三角代换——当被积函数含有类似$\sqrt{ax^2 + bx+c}$这样的形式时，可以先化为以下几种形式再进行三角代换：
   $$
   \sqrt{ \phi^2(x)+k^2},\sqrt{ \phi^2(x)-k^2},\sqrt{k^2-\phi^2(x)}
   $$

3. 根式代换——当被积函数含有根式$\sqrt[n]{ax+b}, \sqrt{ \frac{ax+b}{cx+d}},\sqrt{ae^{bx}+ c}$等时，一般令根式$\sqrt{*}=t$。对既含有$\sqrt[n]{ax+b}$,也含有$\sqrt[m]{ax+b}$的函数，一般取$m$,$n$的最小公倍数$l$，令$\sqrt[l]{ax+b}=t$

4. 倒代换——当被积函数分母的幂次比分子高两次及以上时，可作倒代换，令$x=\frac{1}{t}$

## 有理函数的积分

若$Q_m(x)$在实数域内可因式分解，则因式分解后再把$\frac{P_n(x)}{Q_m(x)}$拆成若干项最简有理分式之和。其中最简有理分式为：$\frac{A}{ax+b},\frac{A_k}{(ax+b)^k},\frac{Ax+B}{p x^2+qx+r},\frac{A_k x+B_k}{(p x^2+qx+ r)^k},(k=2,3,\cdots)$

拆分方法：

1. $Q_m(x)$的一次单因式$ax+b$产生一项$\frac{A}{ax+b}$
2. $Q_m(x)$的$k$重一次因式$(ax+b)^k$产生$k$项，分别为$\frac{A_1}{ax+b},\frac{A_2}{(ax+b)^2},\cdots,\frac{A_k}{(ax+b )^k}(k=2,3,\cdots)$
3. $Q_m(x)$的二次单因式$px^2+qx+r$产生一项$\frac{Ax+B}{px^2+qx+r}$
4. $Q_m(x)$的$k$重二次因式$(px^2+qx+r)^k$产生$k$项，分别为$\frac{A_1 x+B_1}{px^2+qx+r},\frac{A_2 x+B_2}{(px^2+qx+r)^2},\cdots,\frac{A_kx+B_k}{(px^2+qx+r)^k}$

比如，$Q_m(x)=(ax+b)^2 (px^2+qx+r)^2$,则有
$$
\frac{P}{Q}=\frac{A_1}{ax+b}+\frac{A_2}{(ax+b)^2}+\frac{A_3 x+B}{px^2+qx+r}+\frac{A_4x+C}{(px^2+qx+r)^2}
$$

## 华莱士公式（三角相关定积分）

$\int_0^{\frac{\pi}{2}} \sin^n x dx = \int_0^{\frac{\pi}{2}} \cos ^n x dx=  \begin{cases}  \frac{n-1}{n} \cdot \frac{n-3}{n-2} \cdot \cdots \cdot \frac{2}{3} \cdot 1,& n为大于1的奇数 \cr  \frac{n-1}{n} \cdot \frac{n-3}{n-2} \cdot \cdots \cdot \frac{1}{2} \cdot \frac{\pi}{2},& n为正偶数 \end{cases}$

$\int_0^{\pi} \sin^n x dx = \begin {cases} 2 \cdot \frac{n-1}{n} \cdot \frac{n-3}{n-2} \cdot \cdots \cdot \frac{2}{3} \cdot 1,&n为大于1的奇数  \cr 2 \cdot \frac{n-1}{n} \cdot \frac{n-3}{n-2} \cdot \cdots \cdot \frac{1}{2} \cdot \frac{\pi}{2},&n为正偶数 \end{cases}$

$\int_0^{\pi} \cos^n xdx = \begin{cases} 0,&n为正奇数 \cr 2 \cdot \frac{n-1}{n} \cdot \frac{n-3}{n-2} \cdot \cdots \cdot \frac{1}{2} \cdot \frac{\pi}{2},&n为正偶数 \end{cases}$

$\int_0^{2\pi} \cos^n x dx = \int_0^{2\pi} \sin^n x dx =\begin{cases} 0,&n为正奇数 \cr 4 \cdot \frac{n-1}{n} \cdot \frac{n-3}{n-2} \cdot \cdots \cdot \frac{1}{2} \cdot \frac{\pi}{2},&n为正偶数 \end{cases}$

## 常用结论10

$\int_a^b f(x) dx = \int_a^b f(a+b-x) dx$

## 变限积分求导公式

设$F(x)=\int_{\phi_1(x)}^{\phi_2(x)} f(t) dt$，其中$f(x)$在$[a,b]$上连续，可导函数$\phi_1(x)$和$\phi_2(x)$的值域在$[a,b]$上，则在函数$\phi_1(x)$和$\phi_2(x)$的公共定义域上，有
$$
F'(x)=\frac{d}{dx} \left[ \int_{\phi_1(x)}^{\phi_2(x)} f(t)dt \right] = f[\phi_2(x)]\phi_2'(x)-f[\phi_1(x)]\phi_1'(x)
$$

## $\Gamma$函数

定义：$\Gamma(\alpha) = \int_0^{+\infty} x^{\alpha-1}e^{-x} dx$，令$x=t^2$，$2\int_0^{+\infty} t^{ 2\alpha-1 }e^{ -t^2 }dt(x,t>0)$

递推式：$\Gamma(\alpha+1)=\int_0^{+\infty} x^{\alpha} e^{-x} dx = -\int_0^{+\infty} x^{\alpha} d(e^{-x}) = \left. -x^{\alpha} e^{-x} \right|_0^{+\infty} + \int_0^{+\infty} e^{-x} \alpha x^{\alpha-1} dx = \alpha \Gamma(\alpha)$，其中$\Gamma(1)=1,\Gamma(\frac{1}{2})=\sqrt{\pi}$，故$\Gamma(n+1)=n!,\Gamma(2)=1,\Gamma(\frac{5}{2})=\frac{3}{2} \cdot \frac{1}{2} \cdot \Gamma(\frac{1}{2}) = \frac{3}{4} \sqrt{\pi}$

## 用定积分表达和计算旋转体的体积

1. 曲线$y=y(x)$与$x=a,x=b(a<b)$及$x$轴围成的曲边梯形绕$x$轴旋转一周所得到的旋转体的体积为：

$$
V_x=\int_a^b \pi y^2(x) dx
$$

2. 曲线$y=y(x)$与$x=a,x=b(0 \leq a < b )$及$x$轴所围成的去边梯形绕$y$轴旋转一周所得到的旋转体的体积为：
   $$
   V_y=2 \pi \int_a^b x |y(x)| dx
   $$

3. 平面曲线绕定直线旋转

   平面曲线$L:y=f(x),a \leq x \leq b$，且$f(x)$可导

   定直线$L_0:Ax+By+C=0$，且过$L_0$的任一条垂线与$L$至多有一个交点，则$L$绕$L_0$旋转一周所得旋转体的体积为:
   $$
   V=\frac{\pi}{(A^2+B^2)^\frac{3}{2} } \int_a^b [Ax+Bf(x)+C]^2 |Af'(x)-B| dx
   $$

## “平面上的曲边梯形”的形心坐标公式

设平面区域$D={(x,y)|0 \leq y \leq f(x),a \leq x \leq b},y=f(x)$在$[a,b]$上连续，则$D$的形心坐标$\bar{x},\bar{y}$的计算公式为：
$$
\bar{x}=\frac{\iint \limits_D x d \theta}{\iint \limits_D d \theta}=\frac{\int_a^b dx \int_0^{f(x)} x dy}{\int_a^b dx \int_0^{f(x)} dy}=\frac{\int_a^b x f(x) dx}{\int_a^b f(x) dx}
$$

$$
\bar{y}=\frac{\iint \limits_D yd \theta}{\iint \limits_D d \theta}= \frac{\int_a^b dx \int_0^{f(x)} ydy}{\int_a^b dx \int_0^{f(x)} dy}=\frac{\frac{1}{2} \int_a^b f^2(x)dx}{\int_a^b f(x)dx}
$$

## 平面曲线的弧长

1. 若平面光滑曲线由直角坐标方程$y=y(x)(a \leq x \leq b)$给出，则$s=\int_a^b \sqrt{1+[y'(x)]^2} dx$
2. 若平面光滑曲线由参数方程$\begin{cases} x=x(t) \cr y=y(t) \end{cases} (\alpha \leq t \leq \beta)$给出，则$s=\int_a^b \sqrt{[x'(t)]^2+[y'(t) ]^2} dt$
3. 若平面光滑曲线由极坐标方程$r=r(\theta)(\alpha \leq \theta \leq \beta)$给出，则$s=\int_{\alpha}^{\beta} \sqrt{[r(\theta)]^2+[r'(\theta) ]^2} d \theta$

## 旋转曲面的面积（侧面积）

本质只在弧长公式基础上多乘了$2\pi|y(x)|$

1. 曲线$L:y=f(x)(a \leq x \leq b)$绕$x$轴旋转一周所得旋转曲面的面积：
   $$
   S=2 \pi \int_a^b |y| \sqrt{1+(y'_x)^2} dx
   $$

2. 曲线$L: \begin{cases} x=x(t) \cr y=y(t) \end{cases} (\alpha \leq t \beta, x'(t) \neq 0)$绕$x$轴旋转一周所得旋转曲面的面积：
   $$
   S=2\pi \int_{\alpha}^{\beta}|y(t)| \sqrt{(x'_t)^2+(y'_t)}dt
   $$

3. 曲线$L:r=r(\theta)(\alpha \leq \theta \leq \beta)$绕$x$轴旋转一周所得旋转曲面的面积：
   $$
   S=2\pi \int_{\alpha}^{\beta} |r(\theta) \sin \theta|\sqrt{[r(\theta)]^2+[r'(\theta)]^2} d\theta
   $$

## 抽水做功问题

设$\rho$为水的密度，$g$为重力加速度，则将某容器中的水全部抽出所做的功为：$W=\rho g \int_a^b x A(x) dx$

## 古鲁金第一定理

如果一条平面曲线 $L$ 绕同一平面内的一条轴旋转一周，并且旋转轴不与曲线相交，那么生成的旋转曲面的面积等于：
$$
A=2 \pi l \cdot r(\bar{x},\bar{y})
$$
其中$r(\bar{x},\bar{y})$为形心到旋转轴的距离
$$
r(\bar{x},\bar{y})=\frac{\int_a^b \frac{|ax+by+c|}{\sqrt{a^2 + b^2}  } \sqrt{1+[f'(x)]^2}dx}{\int_a^b \sqrt{1+[f'(x)]^2} dx}
$$

## 古鲁金第二定理

类似古鲁金第一定理，讲的是旋转体的体积：
$$
V=2\pi S r(\bar{x},\bar{y})
$$

## 可微的条件

### 必要条件

若函数$z=f(x,y)$在点$(x,y)$处可微，则该函数在该点处的偏导数必存在

### 充分条件

若函数$z=f(x,y)$在点$(x,y)$处的偏导数存在且连续，则该函数在点$(x,y)$处可微

## 隐函数存在定理

### 隐函数存在定理1

对于由方程$F(x,y)=0$确定的隐函数$y=f(x)$，当$F'_y(x,y) \neq 0$时，则有
$$
\frac{dy}{dx}=-\frac{F'_x(x,y)}{F'_y(x,y)}
$$

### 隐函数存在定理2

对于由方程$F(x,y,z)=0$确定的隐函数$z=f(x,y)$，当$F'_z(x,y,z) \neq 0$时，则有
$$
\frac{\partial z}{\partial x}=-\frac{F'_x(x,y,z)}{F'_z(x,y,z)},\quad \frac{\partial z}{\partial y}=-\frac{F'_y(x,y,z)}{F'_z(x,y,z)}
$$

## 二元函数的拉格朗日定理

设$f(x,y)$定义在区域$D$上，且$\frac{\partial[f(x,y)]}{\partial x}=0,\frac{\partial[f(x,y)]}{\partial y}=0,(x,y) \in D$，则$f(x,y)=C$（常数），$(x,y)\in D$

## 无条件极值

### 二元函数取极值的必要条件

设$z=f(x,y)$在点$(x_0,y_0)$处，$\begin{cases} 一阶偏导数存在 \cr 取极值 \end{cases}$则$f'_x ( x_0, y_0)=0 ,  f'_y(x_0,y_0)=0$

注：偏导数不存在的点也可能是极值点

### 二元函数取极值的充分条件

设$f(x,y)$在点$(x_0,y_0)$的某邻域内连续且有一阶及二阶连续偏导数，又$f'_x(x_0,y_0)=0,f'_y(x_0,y_0)=0$，记

$$
f''\_{xx}(x\_0,y\_0)=A,\quad f''\_{xy}(x\_0,y\_0)=B,\quad f''\_{yy}(x\_0,y\_0)=C
$$

$$
\delta=AC-B^2,\qquad
\begin{cases}
\delta>0,\ A<0 &\Rightarrow \text{极大值}, \cr
\delta>0,\ A>0 &\Rightarrow \text{极小值}, \cr
\delta<0 &\Rightarrow \text{非极值}, \cr
\delta=0 &\Rightarrow \text{方法失效}.
\end{cases}
$$

## 条件最值（拉格朗日乘数法）

求目标函数$u=f(x,y,z)$在下列约束条件下的最值：

$$
\begin{cases}
\phi(x,y,z)=0, \cr
\psi(x,y,z)=0.
\end{cases}
$$

可以使用以下方法：

1. 构造辅助函数$F(x,y,z,\lambda,\mu)=f(x,y,z)+\lambda \phi(x,y,z)+\mu \psi(x,y,z)$

2. 令
   $$
   \begin{cases}
   F'\_x=f'\_x+\lambda \phi'\_x+\mu \psi'\_x=0, \cr
   F'\_y=f'\_y+\lambda \phi'\_y+\mu \psi'\_y=0, \cr
   F'\_z=f'\_z+\lambda \phi'\_z+\mu \psi'\_z=0, \cr
   F'\_{\lambda}=\phi(x,y,z)=0, \cr
   F'\_{\mu}=\psi(x,y,z)=0.
   \end{cases}
   $$

3. 解上述方程组的备选点$P_i,i=1,2,3,\cdots , n$，并求$f(P_i)$，取其最大值为$u_{max}$，最小值为$u_{min}$
4. 根据实际问题，必存在最值，所得即为所求

## 轮换对称性

在直角坐标系下，若把$x$与$y$对调后，区域$D$不变，则：
$$
\iint \limits_Df(x,y)dxdy= \iint \limits_D f(y,x) dy dx
$$
这就是轮换对称性，一般对于单独的$f(x,y)$或者$f(y,x)$较难计算，但是$f(x,y)+f(y,x)$较为简单的可采用轮换对称性

## 没有初等函数形式的原函数的式子

以下这些函数没有初等函数形式的原函数，一般需要先交换积分次序再进行积分
$$
\frac{\sin x}{x},\quad \frac{\cos x}{x},\quad \frac{\ln{(1+x)}}{x},\quad \frac{1}{\ln x},\quad \sin^2 x,\quad \cos^2 x,\quad \sin \frac{1}{x},\quad \cos \frac{1}{x},\quad \frac{\tan x}{x},\quad \frac{e^x}{x},\quad e^{ax^2+bx+c}(a\neq 0)
$$

## 一阶线性方程的解

### 可分离变量型微分方程

1. 直接可以分离

   能写成$y'=f(x)g(y)$形式的方程称为可分离变量型微分方程，其解法为：
   $$
   \frac{dy}{dx}=f(x)g(y) \Rightarrow \int \frac{dy}{g(y)}=\int f(x) dx
   $$

2. 换元后可分离

   形如$\frac{dy}{dx}=f(ax+by+c)$的方程，其中常数$a,b$全都不为零，其解法为令$u=ax+by+c$，则$\frac{du}{dx}=a+b\frac{dy}{dx}$，代入原方程得$\frac{du}{dx}=a+bf(u)$

### 齐次型微分方程

形如$\frac{dy}{dx}=\phi(\frac{y}{x})$的方程叫作齐次型微分方程。其解法为，令$u=\frac{y}{x}$，则$y=ux \Rightarrow \frac{dy}{dx}=u+x\frac{du}{dx}$，于是原方程变为$x\frac{du}{dx}+u=\phi (u)$，即$\frac{du}{\phi(u)-u}=\frac{dx}{x}$

### 一阶线性微分方程

形如$y'+p(x)y=q(x)$的方程叫作一阶线性微分方程，其中$p(x),q(x)$为已知的连续函数，其通解公式为：
$$
y=e^{-\int p(x)dx}\left[ \int e^{\int p(x)dx} \cdot q(x)dx+C\right]
$$

## 伯努利方程

形如
$$
\frac{dy}{dx}+p(x)y=q(x)y^n(n \neq0,1)
$$
的方程叫作伯努利方程，其中$p(x),q(x)$为已知的连续函数，其解法为

1. 先变形为$y^{-n} \cdot \frac{dy}{dx}+p(x)y^{1-n}=q(x)$
2. 令$z=y^{1-n}$，得$\frac{dz}{dx}=(1-n)y^{-n}\frac{dy}{dx}$，则$\frac{1}{1-n} \frac{dz}{dx}+p(x)z = q(x)$
3. 解此一阶线性微分方程即可

## 二阶可降阶微分方程

### $y''=f(x,y')$型（方程中不显含未知函数$y$）

1. 令$y'=p,y''=p'$，则原方程变为一阶方程$\frac{dp}{dx}=f(x,p)$
2. 若求得其通解为$p=\phi(x,C_1)$，即$y'=\phi(x,C_1)$，则原方程得通解为$y=\int \phi(x,C_1)dx+C_2$

### $y''=f(y,y')$型（方程中不显含自变量x）

1. 令$y'=p,y''=\frac{dp}{dx}=\frac{dp}{dy} \cdot \frac{dy}{dx}=\frac{dp}{dy}\cdot p$，则原方程变为一阶方程$p\frac{dp}{dy}=f(y,p)$
2. 若求得其通解为$p=\phi(y,C_1)$，则由$p=\frac{dy}{dx}$可得$\frac{dy}{dx}=\phi(y,C_1)$，分离变量得$\frac{dy}{\phi (y,C_1)}=dx$
3. 两边积分得$\int \frac{dy}{\phi(y,C_1)}=x+C_2$，即可求得原方程的通解

### $y''=f(y')$型

此类型不显含$y$，又不显含$x$，可以参考第一种做法

## 全微分方程

若函数$P(x,y),Q(x,y)$在单连通区域$D$上具有一阶连续偏导数，且在$D$内满足$\frac{\partial Q}{\partial x}=\frac{\partial P}{\partial y}$，则$Pdx+Qdy$是某二元函数$u(x,y)$的全微分，若一阶微分方程写成$P(x,y)dx+Q(x,y)dy=0$的形式时，等式左端表达式是$u(x,y)$的全微分，则称该式为全微分方程

## 二阶常系数齐次线性微分方程

对于$y''+py'+qy=0$，其对应的特征方程为$r^2+pr+q=0$，其对应的通解形式如下

1. 若$p^2 -4q>0$，设$r_1,r_2$是特征方程的两个不等实根，即$r_1\neq r_2$，可得其通解为
   $$
   y=C_1e^{r_1x}+C_2e^{r_2x}
   $$

2. 若$p^2-4q=0$，设$r_1,r_2$是特征方程的两个相等的实根，即二重根，令$r_1=r_2=r$，可得其通解为
   $$
   y=(C_1+C_2x)e^{rx}
   $$

3. 若$p^2-4q<0$，设$\alpha \pm \beta i$是特征方程的一对共轭复根，可得其通解为
   $$
   y=e^{\alpha x}(C_1 \cos \beta x+C_2 \sin \beta x)
   $$

## 二阶常系数非齐次线性微分方程

### 概念

方程 $y''+py'+qy=f(x)\ (f(x)\neq0)$ 称为二阶常系数非齐次线性微分方程，其中 $p,q$ 为常数，$f(x)$ 为已知的连续函数，叫作自由项。

### 解的结构

1. 若 $y_1^{\ast}(x)$ 是 $y''+py'+qy=f_1(x)$ 的解，$y\_2^{\ast}(x)$ 是 $y''+py'+qy=f_2(x)$ 的解，则 $y_1^{\ast}(x)+y_2^{\ast}(x)$ 是$y''+py'+qy=f_1(x)+f_2(x)$ 的解。

2. 设 $y_1^{\ast},y_2^{\ast}$ 都是 $y''+py'+qy=f(x)$ 的特解，则 $y_1^{\ast}-y_2^{\ast}$ 是对应齐次方程的解。

### 特解的设定

对于 $y''+py'+qy=f(x)$，设 $P_n(x),P_m(x)$ 分别为 $x$ 的 $n$ 次、$m$ 次多项式。

1. 当自由项 $f(x)=P_n(x)e^{\alpha x}$ 时，特解要设为 $y^*=e^{\alpha x}Q_n(x)x^k$，其中

$$
\begin{cases}
e^{\alpha x}\text{ 照抄},\cr
Q_n(x)\text{ 为 }x\text{ 的 }n\text{ 次多项式},\cr
k=
\begin{cases}
0,& \alpha\text{ 不是特征根},\cr
1,& \alpha\text{ 是单特征根},\cr
2,& \alpha\text{ 是二重特征根}.
\end{cases}
\end{cases}
$$

2. 当自由项 $f(x)=e^{\alpha x}[P_m(x)\cos\beta x+P_n(x)\sin\beta x]$ 时，特解要设为$y^*=e^{\alpha x}[Q_l^{(1)}(x)\cos\beta x+Q_l^{(2)}(x)\sin\beta x]x^k$其中：$l=\max\{m,n\}$，$Q_l^{(1)}(x)$、$Q_l^{(2)}(x)$ 分别为 $x$ 的两个不同的 $l$ 次多项式，

   $k=\begin{cases}
   0, & \alpha+\beta i\text{ 不是特征根},\cr
   1, & \alpha+\beta i\text{ 是特征根}.
   \end{cases}$

### 通解

若 $y(x)=C\_1y\_1(x)+C\_2y\_2(x)$ 是 $y''+py'+qy=0$ 的通解，$y^{\ast}(x)$ 是$y''+py'+qy=f(x)$的一个特解，则 $y(x)+y^{\ast}(x)$ 是 $y''+py'+qy=f(x)$ 的通解。

##  $n(n\geq 2)$ 阶常系数齐次线性微分方程

1. 若 $r$ 为单实根，写 $Ce^{rx}$；

2. 若 $r$ 为 $k$ 重实根，写$(C_1+C_2x+C_3x^2+\cdots+C_kx^{k-1})e^{rx}$；

3. 若 $r$ 为单复根 $\alpha\pm\beta i$，写$e^{\alpha x}(C_1\cos\beta x+C_2\sin\beta x)$；

4. 若 $r$ 为二重复根 $\alpha\pm\beta i$，写$e^{\alpha x}(C_1\cos\beta x+C_2\sin\beta x+C_3x\cos\beta x+C_4x\sin\beta x)$。

## 能写成：$y''+py'+qy=f(x)$ 形式的微分方程（欧拉方程）

形如$x^2\frac{d^2y}{dx^2}+px\frac{dy}{dx}+qy=f(x)$的方程称为欧拉方程，其中 $p$ 与 $q$ 为常数，$f(x)$ 为已知的连续函数。

欧拉方程有固定的解法：

1. 当 $x>0$ 时，令 $x=e^t$，则 $t=\ln x$，$\frac{dt}{dx}=\frac{1}{x}$，于是$\frac{dy}{dx}=\frac{dy}{dt}\cdot\frac{dt}{dx}=\frac{1}{x}\frac{dy}{dt}$，$\frac{d^2y}{dx^2}=\frac{d}{dx}\left(\frac{1}{x}\frac{dy}{dt}\right)=-\frac{1}{x^2}\frac{dy}{dt}+\frac{1}{x^2}\frac{d^2y}{dt^2}$。方程化为$\frac{d^2y}{dt^2}+(p-1)\frac{dy}{dt}+qy=f(e^t)$，即可求解（最后结果别忘了用 $t=\ln x$ 回代成 $x$ 的函数）。

2. 当 $x<0$ 时，令 $x=-e^t$，同理可得。

## 常用结论11（级数性质）

若$\displaystyle \sum_{n=1}^{\infty}u_n$收敛，则$\displaystyle \lim_{n \to \infty}=0$。反之则不一定成立

## 莱布尼兹判别法

给出一交错级数$\displaystyle \sum_{n=1}^{\infty} (-1)^{n-1} u_n ,u_n>0,n=1,2,3,\cdots,$若${u_n}$单调不增且$\displaystyle \lim_{n\to \infty} u_n=0$则级数收敛

## 幂级数运算法则

若幂级数$\displaystyle \sum_{n=0}^{\infty} a_n x^n$与$\displaystyle \sum_{n=0}^{\infty} b_n x^n$的收敛半径分别为$R_a$和$R_b(R_a \neq R_b)$，则有

1. $\displaystyle k \sum_{n=0}^{\infty} a_n x^n = \sum_{n=0}^{\infty} k a_n x^n,|x|<R_a,k$为常数
2. $\displaystyle \sum_{n=0}^{\infty} a_n x^n \pm \sum_{n=0}^{\infty} b_n x^n = \sum_{n=0}^{\infty} (a_n \pm b_n) x^n,|x|<R=\min{R_a,R_b}$
3. $\displaystyle \sum_{n=0}^{\infty} a_n x^n \cdot \sum_{n=0}^{\infty} b_n x^n= \sum_{n=0}^{\infty} \left( \sum_{i=0}^{n} a_i b_{n-i} \right) x^n$

## 周期为$2l$的傅里叶级数

设函数$f(x)$是周期为$2l$的周期函数，且在$[-l,l]$上可积，则称
$$
a_n = \frac{1}{l} \int_{-l}^{l} f(x) \cos \frac{n \pi}{l} xdx(n=0,1,2,\cdots)
$$

$$
b_n = \frac{1}{l}\int_{-l}^{l} f(x) \sin \frac{n \pi}{l} x dx(n=1,2,3,\cdots)
$$

为$f(x)$的以$2l$为周期的傅里叶系数，称级数
$$
\frac{a_0}{2}+\sum_{n=1}^{\infty}\left( a_n \cos \frac{n\pi}{l} x +b_n \sin\frac{n\pi}{l}x \right)
$$
为$f(x)$的以$2l$为周期的傅里叶级数，记作
$$
f(x) \sim \frac{a_0}{2}+\sum_{n=1}^{\infty}\left( a_n \cos \frac{n\pi}{l} x +b_n \sin\frac{n\pi}{l}x \right) = S(x)
$$

## 周期奇延拓与正弦级数展开

### (1)周期奇延拓

设 $f(x)$ 定义在 $[0,l]$ 上，令

$$
F(x)=
\begin{cases}
f(x), & 0<x\le l,\cr
-f(-x), & -l\le x<0,\cr
0, & x=0.
\end{cases}
$$

再令 $F(x)$ 为以 $2l$ 为周期的周期函数。

### (2)正弦级数展开

$$
f(x)\sim \sum_{n=1}^{\infty} b_n\sin\frac{n\pi x}{l},\quad x\in[0,l],
$$

$$
b_n=\frac{2}{l}\int_0^l f(x)\sin\frac{n\pi x}{l}dx
\quad (n=1,2,3,\cdots).
$$

---

## 周期偶延拓与余弦级数展开

### (1)周期偶延拓

设 $f(x)$ 定义在 $[0,l]$ 上，令

$$
F(x)=
\begin{cases}
f(x), & 0\le x\le l,\cr
f(-x), & -l\le x<0.
\end{cases}
$$

再令 $F(x)$ 为以 $2l$ 为周期的周期函数。

### (2)余弦级数展开

$$
f(x)\sim \frac{a_0}{2}+\sum_{n=1}^{\infty}a_n\cos\frac{n\pi x}{l},
\quad x\in[0,l],
$$

$$
a_n=\frac{2}{l}\int_0^l f(x)\cos\frac{n\pi x}{l}dx
\quad (n=0,1,2,\cdots).
$$

## 平面束方程

平面束方程：设 $\pi_i:A_ix+B_iy+C_iz+D_i=0,\ i=1,2$，$A_1,B_1,C_1$ 与 $A_2,B_2,C_2$ 不成比例，则过直线

$$
L:\begin{cases}
A_1x+B_1y+C_1z+D_1=0,\cr
A_2x+B_2y+C_2z+D_2=0
\end{cases}
$$

的平面束方程为

$$
A_1x+B_1y+C_1z+D_1+\lambda(A_2x+B_2y+C_2z+D_2)=0
$$

（不含 $\pi_2$），

或

$$
A_2x+B_2y+C_2z+D_2+\lambda(A_1x+B_1y+C_1z+D_1)=0
$$

（不含 $\pi_1$）。

## 常见二次曲面与柱面

以下均取 $a,b,c,p,q>0$，$k$ 为实常数。图形只画出曲面的有限部分，橙色曲线表示典型截痕；各图的坐标轴与表中方程对应。

### 二次曲面

| 曲面名称 | 标准方程 | 图形 | 识别要点与典型截痕 |
| --- | --- | --- | --- |
| **椭球面** | $\displaystyle \frac{x^2}{a^2}+\frac{y^2}{b^2}+\frac{z^2}{c^2}=1$ | <img src="/post-assets/数学公式速记/quadric-ellipsoid.svg" alt="椭球面三维示意图" width="220"> | 三个平方项均为正，曲面封闭。沿 $x,y,z$ 轴的半轴长分别为 $a,b,c$；平行于坐标面的非退化截痕为椭圆或圆。$a=b=c$ 时为球面。 |
| **单叶双曲面** | $\displaystyle \frac{x^2}{a^2}+\frac{y^2}{b^2}-\frac{z^2}{c^2}=1$ | <img src="/post-assets/数学公式速记/quadric-hyperboloid-one-sheet.svg" alt="以 z 轴为轴的单叶双曲面" width="220"> | 两正一负，负号项对应轴为 $z$ 轴；曲面连成一片，中间收腰。$z=k$ 的截痕总为椭圆或圆；$x=0$、$y=0$ 的截痕为双曲线。 |
| **双叶双曲面** | $\displaystyle \frac{x^2}{a^2}-\frac{y^2}{b^2}-\frac{z^2}{c^2}=1$ | <img src="/post-assets/数学公式速记/quadric-hyperboloid-two-sheets.svg" alt="沿 x 轴两侧张开的双叶双曲面" width="220"> | 一正两负，正号项对应轴为 $x$ 轴；两叶分别向 $x$ 轴正、负方向张开。$x=k$ 且 $\lvert k\rvert>a$ 时截痕为椭圆或圆，$\lvert k\rvert=a$ 时为一点，$\lvert k\rvert<a$ 时无交点。$y=k$ 或 $z=k$ 的截痕为双曲线。 |
| **椭圆抛物面** | $\displaystyle \frac{x^2}{2p}+\frac{y^2}{2q}=z$ | <img src="/post-assets/数学公式速记/quadric-elliptic-paraboloid.svg" alt="顶点在原点、向 z 轴正方向张开的椭圆抛物面" width="220"> | 顶点为原点，沿 $z$ 轴正方向张开，形似碗。$z=k>0$ 的截痕为椭圆或圆；$x=k$ 或 $y=k$ 的截痕为抛物线。$p=q$ 时为旋转抛物面，例如 $z=x^2+y^2$。 |
| **椭圆锥面** | $\displaystyle \frac{x^2}{a^2}+\frac{y^2}{b^2}=\frac{z^2}{c^2}$ | <img src="/post-assets/数学公式速记/quadric-elliptic-cone.svg" alt="以原点为顶点、沿 z 轴上下张开的椭圆锥面" width="220"> | 顶点为原点，沿 $z$ 轴上下张开。$z=k\ne0$ 的截痕为椭圆或圆；$x=0$ 或 $y=0$ 的截痕为两条相交直线。$a=b$ 时为圆锥面。 |
| **双曲抛物面（马鞍面）** | $\displaystyle -\frac{x^2}{2p}+\frac{y^2}{2q}=z$ | <img src="/post-assets/数学公式速记/quadric-hyperbolic-paraboloid.svg" alt="沿 y 方向上弯、沿 x 方向下弯的马鞍面" width="220"> | 两个平方项异号，沿两个方向一上一下弯曲。$x=k$ 时截痕为向上的抛物线，$y=k$ 时为向下的抛物线。$z=k\ne0$ 时为双曲线，$z=0$ 时为两条相交直线。 |
| **双曲抛物面（另一种形式）** | $z=xy$ | <img src="/post-assets/数学公式速记/quadric-saddle-xy.svg" alt="方程 z 等于 xy 的马鞍面" width="220"> | 仍为马鞍面，可由上一种形式旋转平面坐标并调整系数得到。$x=k$ 或 $y=k$ 时截痕为直线；$z=k\ne0$ 时为双曲线，$z=0$ 时为 $x$ 轴与 $y$ 轴。沿 $y=x$ 上弯，沿 $y=-x$ 下弯。 |

### 柱面

柱面是动直线沿准线平行移动形成的曲面。下面三种柱面的方程均不含 $z$，因此母线均平行于 $z$ 轴，曲面沿 $z$ 轴方向无限延伸。

| 曲面名称 | 标准方程 | 图形 | 准线与识别要点 |
| --- | --- | --- | --- |
| **椭圆柱面** | $\displaystyle \frac{x^2}{a^2}+\frac{y^2}{b^2}=1$ | <img src="/post-assets/数学公式速记/quadric-elliptic-cylinder.svg" alt="母线平行于 z 轴的椭圆柱面" width="220"> | 在 $z=0$ 平面内取椭圆为准线，沿 $z$ 方向拉伸。任意 $z=k$ 的截痕均为同样大小的椭圆。$a=b$ 时为圆柱面。 |
| **双曲柱面** | $\displaystyle \frac{x^2}{a^2}-\frac{y^2}{b^2}=1$ | <img src="/post-assets/数学公式速记/quadric-hyperbolic-cylinder.svg" alt="母线平行于 z 轴、具有两片的双曲柱面" width="220"> | 在 $z=0$ 平面内取双曲线为准线，沿 $z$ 方向拉伸，形成两片曲面。任意 $z=k$ 的截痕均为同一双曲线。 |
| **抛物柱面** | $y=ax^2$ | <img src="/post-assets/数学公式速记/quadric-parabolic-cylinder.svg" alt="母线平行于 z 轴、向 y 轴正方向张开的抛物柱面" width="220"> | 在 $z=0$ 平面内取抛物线为准线，沿 $z$ 方向拉伸。开口朝 $y$ 轴正方向；任意 $z=k$ 的截痕均为同一抛物线。 |

## 旋转曲面

定义：曲线 $\Gamma$ 绕一条定直线旋转一周所形成的曲面。

曲线 $\Gamma:\begin{cases}F(x,y,z)=0 \cr G(x,y,z)=0\end{cases}$ 绕直线 $L:\frac{x-x_0}{l}=\frac{y-y_0}{m}=\frac{z-z_0}{n}$ 旋转一周形成一个旋转曲面，旋转曲面方程的求法如下：

如图 17-1 所示，设 $M_0(x_0,y_0,z_0)$，方向向量 $\boldsymbol{\tau}=(l,m,n)$。在母线 $\Gamma$ 上任取一点 $M_1(x_1,y_1,z_1)$，则过 $M_1$ 的纬圆上的任意一点 $P(x,y,z)$ 满足条件

$$
\overrightarrow{M_1P}\perp\boldsymbol{\tau},\quad |\overrightarrow{M_0P}|=|\overrightarrow{M_0M_1}|
$$

即

$$
\begin{cases}
l(x-x_1)+m(y-y_1)+n(z-z_1)=0,\cr
(x-x_0)^2+(y-y_0)^2+(z-z_0)^2=(x_1-x_0)^2+(y_1-y_0)^2+(z_1-z_0)^2
\end{cases}
$$

与方程 $F(x_1,y_1,z_1)=0$ 和 $G(x_1,y_1,z_1)=0$ 联立消去 $x_1,y_1,z_1$，便可得到旋转曲面的方程。

## 方向导数的计算公式

设三元函数 $u=u(x,y,z)$ 在点 $P_0(x_0,y_0,z_0)$ 处可微分，则 $u=u(x,y,z)$ 在点 $P_0$ 处沿任一方向 $l$ 的方向导数都存在，且

$$
\begin{aligned}
\left.\frac{\partial u}{\partial l}\right|\_{P\_0}
&=\lim_{t\to0^+}\frac{u(x\_0+\Delta x,y\_0+\Delta y,z\_0+\Delta z)-u(x\_0,y\_0,z\_0)}{\sqrt{(\Delta x)^2+(\Delta y)^2+(\Delta z)^2}}\cr
&=\lim_{t\to0^+}\frac{u\_x'(P\_0)\Delta x+u\_y'(P\_0)\Delta y+u\_z'(P\_0)\Delta z+o(t)}{\sqrt{(\Delta x)^2+(\Delta y)^2+(\Delta z)^2}}\cr
&=u\_x'(P\_0)\cos\alpha+u\_y'(P\_0)\cos\beta+u\_z'(P\_0)\cos\gamma
\end{aligned}
$$

其中 $\cos\alpha,\cos\beta,\cos\gamma$ 为方向 $l$ 的方向余弦。

$$
\cos\alpha=\frac{\Delta x}{\sqrt{(\Delta x)^2+(\Delta y)^2+(\Delta z)^2}}
$$

$$
\cos\beta=\frac{\Delta y}{\sqrt{(\Delta x)^2+(\Delta y)^2+(\Delta z)^2}}
$$

$$
\cos\gamma=\frac{\Delta z}{\sqrt{(\Delta x)^2+(\Delta y)^2+(\Delta z)^2}}
$$

$(\cos\alpha,\cos\beta,\cos\gamma)$ 是单位向量。

## 散度

定义：设向量场 $A(x,y,z)=P(x,y,z)\boldsymbol{i}+Q(x,y,z)\boldsymbol{j}+R(x,y,z)\boldsymbol{k}$，则

$$
\operatorname{div}A=\frac{\partial P}{\partial x}+\frac{\partial Q}{\partial y}+\frac{\partial R}{\partial z}
$$

叫作向量场 $A$ 的散度。

散度表示向量场中某点向外（内）流动的强度。

## 旋度

定义：设向量场 $A(x,y,z)=P(x,y,z)\boldsymbol{i}+Q(x,y,z)\boldsymbol{j}+R(x,y,z)\boldsymbol{k}$，则

$$
\operatorname{rot}A=
\begin{vmatrix}
\boldsymbol{i}&\boldsymbol{j}&\boldsymbol{k}\cr
\frac{\partial}{\partial x}&\frac{\partial}{\partial y}&\frac{\partial}{\partial z}\cr
P&Q&R
\end{vmatrix}
$$

叫作向量场 $A$ 的旋度。

旋度描述向量场中向量旋转量的强度。

## 球坐标系

令

$$
\begin{cases}
x=r\sin\varphi\cos\theta,\cr
y=r\sin\varphi\sin\theta,\cr
z=r\cos\varphi,
\end{cases}
$$

则 $dv=r^2\sin\varphi\,drd\varphi d\theta$。

## 三重积分换元法

$$
\iiint_{\Omega_{xyz}}f(x,y,z)\,dxdydz
$$

令

$$
\begin{cases}
x=x(u,v,w),\cr
y=y(u,v,w),\cr
z=z(u,v,w),
\end{cases}
$$

则

$$
\begin{aligned}
&\iiint_{\Omega_{xyz}}f(x,y,z)\,dxdydz\cr
&=\iiint_{\Omega_{uvw}}f[x(u,v,w),y(u,v,w),z(u,v,w)]
\left\lvert\frac{\partial(x,y,z)}{\partial(u,v,w)}\right\rvert\,dudvdw
\end{aligned}
$$

## 体心计算公式

对于空间物体，若体密度为 $\rho(x,y,z)$，$\Omega$ 是物体所占的空间区域，则计算重心 $(\bar{x},\bar{y},\bar{z})$ 的公式为
$$
\bar{x}=\frac{\displaystyle\iiint_\Omega x\rho(x,y,z)\,dv}{\displaystyle\iiint_\Omega \rho(x,y,z)\,dv},
\quad
\bar{y}=\frac{\displaystyle\iiint_\Omega y\rho(x,y,z)\,dv}{\displaystyle\iiint_\Omega \rho(x,y,z)\,dv},
\quad
\bar{z}=\frac{\displaystyle\iiint_\Omega z\rho(x,y,z)\,dv}{\displaystyle\iiint_\Omega \rho(x,y,z)\,dv}.
$$

由于三个公式的分母相同，因此只需计算一次即可。

## 转动惯量计算

对于空间物体，若体密度为 $\rho(x,y,z)$，$\Omega$ 是物体所占的空间区域，则计算该物体对 $x$ 轴、$y$ 轴、$z$ 轴和原点 $O$ 的转动惯量 $I_x,I_y,I_z$ 和 $I_O$ 公式分别为
$$
I_x=\displaystyle\iiint_\Omega(y^2+z^2)\rho(x,y,z)\,dv,
$$

$$
I_y=\displaystyle\iiint_\Omega(z^2+x^2)\rho(x,y,z)\,dv,
$$

$$
I_z=\displaystyle\iiint_\Omega(x^2+y^2)\rho(x,y,z)\,dv,
$$

$$
I_O=\displaystyle\iiint_\Omega(x^2+y^2+z^2)\rho(x,y,z)\,dv.
$$

## 引力计算

对于空间物体，若体密度为 $\rho(x,y,z)$，$\Omega$ 是物体所占的空间区域，则计算该物体对物体外一点 $M_0(x_0,y_0,z_0)$ 处的质量为 $m$ 的质点的引力 $(F_x,F_y,F_z)$ 公式为
$$
F_x=Gm\displaystyle\iiint_\Omega\frac{\rho(x,y,z)(x-x_0)}{\left[(x-x_0)^2+(y-y_0)^2+(z-z_0)^2\right]^{\frac32}}\,dv,
$$

$$
F_y=Gm\displaystyle\iiint_\Omega\frac{\rho(x,y,z)(y-y_0)}{\left[(x-x_0)^2+(y-y_0)^2+(z-z_0)^2\right]^{\frac32}}\,dv,
$$

$$
F_z=Gm\displaystyle\iiint_\Omega\frac{\rho(x,y,z)(z-z_0)}{\left[(x-x_0)^2+(y-y_0)^2+(z-z_0)^2\right]^{\frac32}}\,dv.
$$

## 第一型曲线积分

### 平面情形

1. 若平面曲线 $L$ 由 $y=y(x)$（$a\le x\le b$）给出，则 $ds=\sqrt{1+[y'(x)]^2}\,dx$，且

$$
\int_L f(x,y)\,ds=\int_a^b f[x,y(x)]\sqrt{1+[y'(x)]^2}\,dx.
$$

2. 若平面曲线 $L$ 由参数式 $\begin{cases}x=x(t),\cr y=y(t)\end{cases}$（$\alpha\le t\le\beta$）给出，则 $ds=\sqrt{[x'(t)]^2+[y'(t)]^2}\,dt$，且

$$
\int_L f(x,y)\,ds=\int_\alpha^\beta f[x(t),y(t)]\sqrt{[x'(t)]^2+[y'(t)]^2}\,dt.
$$

3. 若平面曲线 $L$ 由极坐标形式 $r=r(\theta)$（$\alpha\le\theta\le\beta$）给出，则 $ds=\sqrt{[r(\theta)]^2+[r'(\theta)]^2}\,d\theta$，且

$$
\int_L f(x,y)\,ds=\int_\alpha^\beta f[r(\theta)\cos\theta,r(\theta)\sin\theta]\sqrt{[r(\theta)]^2+[r'(\theta)]^2}\,d\theta.
$$

### 空间情形

若空间曲线 $\Gamma$ 由参数式 $\begin{cases}x=x(t),\cr y=y(t),\cr z=z(t)\end{cases}$（$\alpha\le t\le\beta$）给出，则 $ds=\sqrt{[x'(t)]^2+[y'(t)]^2+[z'(t)]^2}\,dt$，且

$$
\int_\Gamma f(x,y,z)\,ds=\int_\alpha^\beta f[x(t),y(t),z(t)]\sqrt{[x'(t)]^2+[y'(t)]^2+[z'(t)]^2}\,dt.
$$

## 第一型曲面积分

1. 一投：将 $\Sigma$ 投影到某一平面（比如 $xOy$ 面）上，设投影区域为 $D$（比如 $D_{xy}$）；

2. 二代：将 $z=z(x,y)$ 或 $F(x,y,z)=0$ 代入 $f(x,y,z)$；

3. 三计算：计算 $z_x'$、$z_y'$，则 $dS=\sqrt{1+(z_x')^2+(z_y')^2}\,dxdy$。

这就把第一类曲面积分化成了二重积分（比如化成关于 $x,y$ 的二重积分），得到

$$
\begin{aligned}
\iint_\Sigma f(x,y,z)\,dS
&=\iint_{D_{xy}}f[x,y,z(x,y)]\sqrt{1+(z_x')^2+(z_y')^2}\,dxdy.
\end{aligned}
$$

## 第二型曲线积分

如果 $L$ 由方程 $y=y(x)$（$x:a\to b$）给出，可以看作参数方程 $\begin{cases}x=x,\cr y=y(x),\end{cases}$ 于是有

$$
\begin{aligned}
&\int_L P(x,y)\,dx+Q(x,y)\,dy\cr
&=\int_a^b\left\lbrace P[x,y(x)]+Q[x,y(x)]y'(x)\right\rbrace dx.
\end{aligned}
$$

## 格林公式

设平面有界闭区域 $D$ 由分段光滑曲线 $L$ 围成，$P(x,y)$、$Q(x,y)$ 在 $D$ 上具有一阶连续偏导数，$L$ 取正向，则

$$
\oint_L P(x,y)\,dx+Q(x,y)\,dy=\iint_D\left(\frac{\partial Q}{\partial x}-\frac{\partial P}{\partial y}\right)d\sigma.
$$

**使用条件：**

1. 曲线 $L$ 封闭；

2. $P(x,y)$、$Q(x,y)$ 在区域 $D$ 上具有一阶连续偏导数；

3. 曲线 $L$ 取正向，即沿曲线行进时区域 $D$ 始终位于左侧。

## 第二型曲面积分

基本方法——化为二重积分。

拆成三个积分（如果有的话），一个一个做：

$$
\begin{aligned}
&\iint_\Sigma P(x,y,z)\,dydz+Q(x,y,z)\,dzdx+R(x,y,z)\,dxdy\\
&=\iint_\Sigma P(x,y,z)\,dydz+\iint_\Sigma Q(x,y,z)\,dzdx+\iint_\Sigma R(x,y,z)\,dxdy.
\end{aligned}
$$

## 高斯公式

设空间有界闭区域 $\Omega$ 由有向分片光滑封闭曲面 $\Sigma$ 围成，$P(x,y,z)$、$Q(x,y,z)$、$R(x,y,z)$ 在 $\Omega$ 上具有一阶连续偏导数，则有公式

$$
\oiint_\Sigma P\,dydz+Q\,dzdx+R\,dxdy
=\iiint_\Omega\left(\frac{\partial P}{\partial x}+\frac{\partial Q}{\partial y}+\frac{\partial R}{\partial z}\right)dv.
$$

其中，$\Sigma$ 是 $\Omega$ 的整个边界曲面的外侧。

**注意：**

- $\Sigma$ 必须是封闭曲面，且取外侧方向。
- $P$、$Q$、$R$ 在 $\Omega$ 上具有一阶连续偏导数。
- $\frac{\partial P}{\partial x}+\frac{\partial Q}{\partial y}+\frac{\partial R}{\partial z}=\operatorname{div}\boldsymbol{A}$，即向量场的散度。
- 若曲面取内侧方向，则积分结果需要变号。

## 斯托克斯公式

设 $\Omega$ 为某空间区域，$\Sigma$ 为 $\Omega$ 内的分片光滑有向曲面片，$\Gamma$ 为逐段光滑的 $\Sigma$ 的边界，它的方向与 $\Sigma$ 的法向量成右手系，函数 $P(x,y,z)$、$Q(x,y,z)$ 与 $R(x,y,z)$ 在 $\Omega$ 内具有连续的一阶偏导数，则有斯托克斯公式：

$$
\begin{aligned}
\oint_\Gamma Pdx+Qdy+Rdz
&=\iint_\Sigma
\begin{vmatrix}
dydz & dzdx & dxdy\cr
\frac{\partial}{\partial x} & \frac{\partial}{\partial y} & \frac{\partial}{\partial z}\cr
P & Q & R
\end{vmatrix}
\quad\text{（此为第二类曲面积分形式）}\cr
&=\iint_\Sigma
\begin{vmatrix}
\cos\alpha & \cos\beta & \cos\gamma\cr
\frac{\partial}{\partial x} & \frac{\partial}{\partial y} & \frac{\partial}{\partial z}\cr
P & Q & R
\end{vmatrix}dS
\quad\text{（此为第一类曲面积分形式）}.
\end{aligned}
$$

其中 $\boldsymbol{n}^{\circ}=(\cos\alpha,\cos\beta,\cos\gamma)$ 为 $\Sigma$ 的单位外法向量。
