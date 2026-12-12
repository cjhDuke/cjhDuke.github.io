export const notes: Record<
	string,
	{ idea: string; formula: string; code: string }
> = {
	raster: {
		idea: "把斜边拖到像素中心附近。只看中心时，像素可能从空白直接变成整格蓝色。增加采样点后，用落在三角形内的点数占比估算覆盖率，边缘就有了深浅过渡。",
		formula:
			"覆盖率 ≈ 内部样本数 / 总样本数。点 P = αA + βB + γC，且 α + β + γ = 1。对于非退化三角形，三个权重都非负时，P 位于三角形内或边界上。",
		code: `function coverage(samples, inside) {
  const hits = samples.filter(point => inside(point));
  return hits.length / samples.length;
}`,
	},
	ray: {
		idea: "沿入射方向寻找最近的前向交点。在交点处画出单位法线，将光线沿法线的分量取反，切向分量保持不变。试着让光线擦过球面，观察出射方向如何变化。",
		formula:
			"射线 P(t) = O + tD。将它代入圆的方程 ‖P(t) − C‖² = r²，选择最近的有效正根。单位法线为 N 时，反射方向 R = D − 2(D · N)N。",
		code: `function reflect([dx, dy], [nx, ny]) {
  const scale = 2 * (dx * nx + dy * ny);
  return [dx - scale * nx, dy - scale * ny];
}`,
	},
	bezier: {
		idea: "拖动中间的两个控制点，端点保持不变，曲线弯曲的方向随之改变。沿每条控制边按同一个比例 t 取点，再对新点重复操作，三轮后就得到曲线上的一点。",
		formula:
			"B(t) = (1 − t)³P₀ + 3(1 − t)²tP₁ + 3(1 − t)t²P₂ + t³P₃，0 ≤ t ≤ 1。四个系数相加恒为 1。",
		code: `function bezier(points, t) {
  if (points.length === 1) return points[0];
  const next = points.slice(1).map((p, i) =>
    p.map((v, j) => (1 - t) * points[i][j] + t * v)
  );
  return bezier(next, t);
}`,
	},
};
