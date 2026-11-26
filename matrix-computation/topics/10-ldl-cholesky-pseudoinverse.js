window.registerTopic({
  id: "ldl-cholesky-pseudoinverse",
  title: "LDL-разложение, разложение Холецкого и псевдообратные матрицы",
  questions: [
    {
      type: "theory",
      question: String.raw`Какие условия на матрицу $A \in \mathbb{C}^{n\times n}$ гарантируют существование и единственность её $LDL^*$-разложения (с единичной диагональю у $L$ и вещественной диагональной $D$), но при этом исключают существование разложения Холецкого $A = L_{\text{хол}}L_{\text{хол}}^*$?`,
      options: [
        String.raw`Матрица $A$ невырождена, и все её угловые миноры строго положительны, но матрица не является эрмитовой.`,
        String.raw`Матрица $A$ эрмитова и положительно полуопределена, причём хотя бы один из её угловых миноров равен нулю.`,
        String.raw`Матрица $A$ эрмитова, и все её угловые миноры отличны от нуля, но среди них есть отрицательные.`,
        String.raw`Матрица $A$ нормальна, а все её собственные значения вещественны и отличны от нуля.`
      ],
      correct: 2,
      explanation: String.raw`Для существования и единственности $LDL^*$-разложения достаточно эрмитовости $A$ и отличия от нуля всех её угловых миноров $\Delta_k \neq 0$. Разложение Холецкого требует положительной определённости $A$, то есть строго положительных угловых миноров $\Delta_k > 0$ по критерию Сильвестра. Если среди $\Delta_k$ есть отрицательные, $LDL^*$ существует, а Холецкого — нет. У неэрмитовой матрицы $LDL^*$ не может существовать (так как $(LDL^*)^* = LDL^*$), а нулевой угловой минор нарушает достаточное условие теоремы.`
    },
    {
      type: "theory",
      question: String.raw`Пусть для эрмитовой положительно определённой матрицы $A \in \mathbb{C}^{n\times n}$ найдено разложение $A = L_0 D L_0^*$, где $L_0$ — нижнетреугольная с единицами на диагонали, а $D = \operatorname{diag}(d_1, \dots, d_n)$. Как выражаются элементы $d_k$ через угловые миноры $\Delta_k = \det A_k$ и как получить множитель $L$ разложения Холецкого $A = LL^*$?`,
      options: [
        String.raw`$d_k = \frac{\Delta_k}{\Delta_{k-1}}$ (при $\Delta_0 = 1$) и $L = L_0 D^{1/2}$, где $D^{1/2} = \operatorname{diag}(\sqrt{d_1}, \dots, \sqrt{d_n})$.`,
        String.raw`$d_k = \frac{\Delta_k}{\Delta_{k-1}}$ (при $\Delta_0 = 1$) и $L = D^{1/2} L_0$, где $D^{1/2} = \operatorname{diag}(\sqrt{d_1}, \dots, \sqrt{d_n})$.`,
        String.raw`$d_k = \Delta_k$ и $L = L_0 D^{1/2}$, где $D^{1/2} = \operatorname{diag}(\sqrt{d_1}, \dots, \sqrt{d_n})$.`,
        String.raw`$d_k = \sqrt{\Delta_k}$ и $L = D^{1/2} L_0$, где $D^{1/2} = \operatorname{diag}(\sqrt{d_1}, \dots, \sqrt{d_n})$.`
      ],
      correct: 0,
      explanation: String.raw`Для $k$-й угловой подматрицы $A_k = (L_0)_k D_k (L_0)_k^*$ определитель равен $\Delta_k = 1 \cdot (d_1 \cdots d_k) \cdot 1$, откуда $d_k = \Delta_k / \Delta_{k-1}$. При переходе к разложению Холецкого матрица $D^{1/2}$ умножается справа на $L_0$: $A = L_0 D^{1/2} D^{1/2} L_0^* = (L_0 D^{1/2})(L_0 D^{1/2})^*$. Частая ошибка — умножать $L_0$ на $D^{1/2}$ слева, что меняет строки вместо столбцов и даёт неверное произведение.`
    },
    {
      type: "theory",
      question: String.raw`Пусть вещественная симметричная матрица $A \in \mathbb{R}^{n\times n}$ представлена в виде $A = LDL^\top$, где $L$ — нижнетреугольная матрица с единицами на диагонали, а $D = \operatorname{diag}(d_1, \dots, d_n)$. Какое утверждение о связи собственных значений $A$ и чисел $d_1, \dots, d_n$ верно?`,
      options: [
        String.raw`Собственные значения матрицы $A$ в точности совпадают с диагональными элементами $d_1, \dots, d_n$ матрицы $D$.`,
        String.raw`Диагональные элементы $d_1, \dots, d_n$ равны квадратам собственных значений матрицы $A$ с сохранением знака.`,
        String.raw`Инерции матриц $A$ и $D$ совпадают только при дополнительном условии ортогональности матрицы $L$.`,
        String.raw`Количества положительных, отрицательных и нулевых собственных значений у матриц $A$ и $D$ совпадают.`
      ],
      correct: 3,
      explanation: String.raw`Поскольку $\det L = 1$, матрица $L$ обратима, и матрицы $A$ и $D$ конгруэнтны ($A = LDL^\top$). По закону инерции Сильвестра конгруэнтные симметричные матрицы имеют одинаковую инерцию — равное число положительных, отрицательных и нулевых собственных значений. Сами собственные значения при этом не обязаны совпадать, так как $L^\top \neq L^{-1}$ в общем случае.`
    },
    {
      type: "theory",
      question: String.raw`Пусть $A \in \mathbb{C}^{m\times n}$. Какие четыре условия определяют псевдообратную матрицу по Муру — Пенроузу $A^+ \in \mathbb{C}^{n\times m}$?`,
      options: [
        String.raw`$AA^+ = I_m$, $A^+A = I_n$, $(AA^+)^* = AA^+$ и $(A^+A)^* = A^+A$.`,
        String.raw`$AA^+A = A$, $A^+AA^+ = A^+$, $(AA^+)^* = AA^+$ и $(A^+A)^* = A^+A$.`,
        String.raw`$AA^+A = A$, $A^+AA^+ = A^+$, $(A^+)^* = A^+$ и $(AA^+)^* = AA^+$.`,
        String.raw`$AA^+A = A$, $A^+AA^+ = A^+$, $(AA^+)^* = A^+A$ и $AA^+ = A^+A$.`
      ],
      correct: 1,
      explanation: String.raw`По определению Мура — Пенроуза матрица $A^+$ должна удовлетворять двум обобщённым условиям обратимости ($AA^+A = A$, $A^+AA^+ = A^+$) и условиям эрмитовости произведений $AA^+$ и $A^+A$. Равенства $AA^+ = I_m$ и $A^+A = I_n$ одновременно выполняются только для квадратных невырожденных матриц, а сама матрица $A^+$ не обязана быть эрмитовой.`
    },
    {
      type: "theory",
      question: String.raw`Пусть $A = U\Sigma V^*$ — сингулярное разложение матрицы $A \in \mathbb{C}^{m\times n}$, где $U \in U(m)$, $V \in U(n)$, а $\Sigma \in \mathbb{R}^{m\times n}$ содержит сингулярные числа $\sigma_1 \ge \dots \ge \sigma_r > 0$. Какая формула задаёт $A^+$ и как ведёт себя псевдообратная при умножении на ненулевой комплексный скаляр $\alpha \in \mathbb{C}$?`,
      options: [
        String.raw`$A^+ = U\Sigma^+ V^*$ и $(\alpha A)^+ = \frac{1}{\alpha} A^+$, где $\Sigma^+ \in \mathbb{R}^{m\times n}$ получена заменой ненулевых $\sigma_i$ на $1/\sigma_i$.`,
        String.raw`$A^+ = V\Sigma^+ U^*$ и $(\alpha A)^+ = \frac{1}{\overline{\alpha}} A^+$, где $\Sigma^+ \in \mathbb{R}^{n\times m}$ получена из $\Sigma^\top$ заменой ненулевых $\sigma_i$ на $1/\sigma_i$.`,
        String.raw`$A^+ = V^*\Sigma^+ U$ и $(\alpha A)^+ = \frac{1}{|\alpha|} A^+$, где $\Sigma^+ \in \mathbb{R}^{n\times m}$ получена из $\Sigma^\top$ заменой ненулевых $\sigma_i$ на $1/\sigma_i$.`,
        String.raw`$A^+ = V\Sigma^+ U^*$ и $(\alpha A)^+ = \frac{1}{\alpha} A^+$, где $\Sigma^+ \in \mathbb{R}^{n\times m}$ получена из $\Sigma^\top$ заменой ненулевых $\sigma_i$ на $1/\sigma_i$.`
      ],
      correct: 3,
      explanation: String.raw`При переходе к псевдообратной матрицы $U$ и $V$ меняются местами ($A^+ = V\Sigma^+ U^*$), а размерность $\Sigma^+$ становится $n \times m$. Для ненулевого $\alpha \in \mathbb{C}$ выполняется $(\alpha A)^+ = \frac{1}{\alpha} A^+$ без комплексного сопряжения: при подстановке $\frac{1}{\alpha}A^+$ множители $\alpha$ и $\frac{1}{\alpha}$ взаимно сокращаются во всех четырёх условиях Мура — Пенроуза.`
    },
    {
      type: "theory",
      question: String.raw`Пусть матрица $A \in \mathbb{C}^{m\times n}$ имеет полный столбцовый ранг ($\operatorname{rank}(A) = n < m$). Какое из утверждений гарантированно выполняется?`,
      options: [
        String.raw`Матрица $A^*A$ обратима, $A^+ = (A^*A)^{-1}A^*$ и $A^+A = I_n$, но $AA^+$ не равна $I_m$.`,
        String.raw`Матрица $AA^*$ обратима, $A^+ = A^*(AA^*)^{-1}$ и $AA^+ = I_m$, но $A^+A$ не равна $I_n$.`,
        String.raw`Матрица $A^*A$ обратима, $A^+ = (A^*A)^{-1}A^*$, причём одновременно $A^+A = I_n$ и $AA^+ = I_m$.`,
        String.raw`Обе матрицы $A^*A$ и $AA^*$ вырождены, поэтому $A^+$ невозможно выразить через обычное обращение.`
      ],
      correct: 0,
      explanation: String.raw`При полном столбцовом ранге ($\operatorname{rank}(A) = n$) матрица Грама $A^*A \in \mathbb{C}^{n\times n}$ имеет ранг $n$ и потому обратима, откуда $A^+ = (A^*A)^{-1}A^*$ и $A^+A = I_n$. При этом $\operatorname{rank}(AA^+) \le n < m$, поэтому $AA^+$ не может быть единичной матрицей $I_m$. Формула $A^*(AA^*)^{-1}$ относится к случаю полного строчного ранга.`
    },
    {
      type: "theory",
      question: String.raw`Равенство $(AB)^+ = B^+A^+$ для согласованных матриц $A \in \mathbb{C}^{m\times k}$ и $B \in \mathbb{C}^{k\times n}$ выполняется не всегда. Какое из перечисленных достаточных условий гарантирует его справедливость согласно критерию Гревилля?`,
      options: [
        String.raw`Матрицы $A$ и $B$ имеют одинаковый ранг, отличный от нуля: $\operatorname{rank}(A) = \operatorname{rank}(B) > 0$.`,
        String.raw`Матрица $A$ имеет полный строчный ранг ($\operatorname{rank}(A) = m$), а матрица $B$ — полный столбцовый ранг ($\operatorname{rank}(B) = n$).`,
        String.raw`Столбцы матрицы $A$ линейно независимы ($\operatorname{rank}(A) = k$), и строки матрицы $B$ линейно независимы ($\operatorname{rank}(B) = k$).`,
        String.raw`Матрицы $A$ и $B$ вещественны, а их произведение $AB$ не равно нулевой матрице.`
      ],
      correct: 2,
      explanation: String.raw`Одним из основных достаточных условий критерия Гревилля является линейная независимость столбцов $A$ (полный столбцовый ранг) и строк $B$ (полный строчный ранг) — именно это позволяет вычислять псевдообратную через скелетное разложение $A = BC$. Противоположное сочетание (полный строчный ранг у $A$ и столбцовый у $B$) равенства не гарантирует.`
    },
    {
      type: "practice",
      question: String.raw`Найдите диагональную матрицу $D$ и элемент $l_{32}$ в разложении $A = LDL^\top$ для симметричной матрицы $A = \begin{pmatrix} 2 & 4 & -2 \\ 4 & 5 & -1 \\ -2 & -1 & 3 \end{pmatrix}$.`,
      options: [
        String.raw`$D = \operatorname{diag}(2, 5, 3)$ и $l_{32} = -1$.`,
        String.raw`$D = \operatorname{diag}(2, -3, 4)$ и $l_{32} = -1$.`,
        String.raw`$D = \operatorname{diag}(2, -3, 4)$ и $l_{32} = 1$.`,
        String.raw`$D = \operatorname{diag}(2, -3, -2)$ и $l_{32} = -1$.`
      ],
      correct: 1,
      explanation: String.raw`Находим $LU$-разложение методом Гаусса. На первом шаге множители $l_{21} = 4/2 = 2$, $l_{31} = -2/2 = -1$; после вычитания первой строки получаем подматрицу $\begin{pmatrix} -3 & 3 \\ 3 & 1 \end{pmatrix}$. На втором шаге $d_2 = u_{22} = -3$ и $l_{32} = 3/(-3) = -1$. Вычитая вторую строку, умноженную на $-1$, из третьей (то есть прибавляя её), получаем $d_3 = 1 + 3 = 4$. Итак, $D = \operatorname{diag}(2, -3, 4)$ и $l_{32} = -1$.`
    },
    {
      type: "practice",
      question: String.raw`Вычислите третью строку матрицы $L$ в разложении Холецкого $A = LL^\top$ (с положительными диагональными элементами) для матрицы $A = \begin{pmatrix} 4 & -2 & 4 \\ -2 & 10 & 1 \\ 4 & 1 & 9 \end{pmatrix}$.`,
      options: [
        String.raw`$(2, \; -1/3, \; 2)$`,
        String.raw`$(1, \; 1/3, \; 2)$`,
        String.raw`$(2, \; 1, \; 2)$`,
        String.raw`$(2, \; 1, \; 4)$`
      ],
      correct: 2,
      explanation: String.raw`По алгоритму Холецкого (по столбцам): $l_{11} = \sqrt{4} = 2$, $l_{21} = -2/2 = -1$, $l_{31} = 4/2 = 2$. Во втором столбце: $l_{22} = \sqrt{10 - (-1)^2} = 3$, а $l_{32} = \frac{1}{3}(1 - l_{31}l_{21}) = \frac{1}{3}(1 - 2\cdot(-1)) = 1$. В третьем столбце: $l_{33} = \sqrt{9 - 2^2 - 1^2} = \sqrt{4} = 2$. Вариант $(2, -1/3, 2)$ возникает из-за ошибки со знаком $l_{21}$, а $(2, 1, 4)$ — если забыть извлечь корень для $l_{33}$.`
    },
    {
      type: "practice",
      question: String.raw`При каких вещественных значениях параметра $t$ для матрицы $A(t) = \begin{pmatrix} 2 & 2 & 0 \\ 2 & 3 & 1 \\ 0 & 1 & t \end{pmatrix}$ существует разложение Холецкого $A(t) = LL^\top$?`,
      options: [
        String.raw`При всех $t > 1$.`,
        String.raw`При всех $t \ge 1$.`,
        String.raw`При всех $t > 0$.`,
        String.raw`При всех $t \neq 1$.`
      ],
      correct: 0,
      explanation: String.raw`Матрица $A(t)$ симметрична, поэтому разложение Холецкого существует тогда и только тогда, когда все её угловые миноры строго положительны: $\Delta_1 = 2 > 0$, $\Delta_2 = 2\cdot 3 - 2^2 = 2 > 0$, $\Delta_3 = 2(3t - 1) - 2(2t) = 2(t - 1) > 0 \iff t > 1$. При $t = 1$ матрица вырождена (положительно полуопределена, $l_{33} = 0$), а условие $t \neq 1$ отвечает лишь за $LDL^\top$-разложение.`
    },
    {
      type: "practice",
      question: String.raw`Для системы $Bx = b$ с правой частью $b = (6, 4, 3)^\top$ известно разложение Холецкого $B = LL^\top$, где $L = \begin{pmatrix} 2 & 0 & 0 \\ 1 & 1 & 0 \\ 0 & 2 & 1 \end{pmatrix}$. Сколько треугольных систем нужно решить для нахождения $x$ и чему равно решение $x$?`,
      options: [
        String.raw`Одну треугольную систему ($Lx = b$); решение $x = (3, 1, 1)^\top$.`,
        String.raw`Две треугольные системы ($Ly = b$, затем $Lx = y$); решение $x = (3/2, -1/2, 2)^\top$.`,
        String.raw`Три треугольные системы (по числу неизвестных); решение $x = (2, 1, 1)^\top$.`,
        String.raw`Две треугольные системы ($Ly = b$, затем $L^\top x = y$); решение $x = (2, -1, 1)^\top$.`
      ],
      correct: 3,
      explanation: String.raw`Система $LL^\top x = b$ сводится к двум треугольным системам: сначала прямая подстановка $Ly = b$ даёт $y_1 = 3$, $y_2 = 4 - 3 = 1$, $y_3 = 3 - 2\cdot 1 = 1$, затем обратная подстановка $L^\top x = y$ даёт $x_3 = 1$, $x_2 = 1 - 2\cdot 1 = -1$ и $2x_1 + (-1) = 3 \implies x_1 = 2$. Распространённая ошибка — забыть транспонировать $L$ на втором шаге.`
    },
    {
      type: "practice",
      question: String.raw`Вычислите псевдообратную матрицу $A^+$ для прямоугольной диагональной матрицы $A = \begin{pmatrix} 4 & 0 & 0 \\ 0 & 0 & 0 \\ 0 & 0 & -5 \\ 0 & 0 & 0 \end{pmatrix}$.`,
      options: [
        String.raw`$\begin{pmatrix} 1/4 & 0 & 0 \\ 0 & 0 & 0 \\ 0 & 0 & -1/5 \\ 0 & 0 & 0 \end{pmatrix}$`,
        String.raw`$\begin{pmatrix} 1/4 & 0 & 0 & 0 \\ 0 & 0 & 0 & 0 \\ 0 & 0 & -1/5 & 0 \end{pmatrix}$`,
        String.raw`$\begin{pmatrix} 1/4 & 0 & 0 & 0 \\ 0 & 0 & 0 & 0 \\ 0 & 0 & 1/5 & 0 \end{pmatrix}$`,
        String.raw`$\begin{pmatrix} 1/4 & 0 & 0 & 0 \\ 0 & 1 & 0 & 0 \\ 0 & 0 & -1/5 & 0 \end{pmatrix}$`
      ],
      correct: 1,
      explanation: String.raw`Для диагональной прямоугольной матрицы $A \in \mathbb{R}^{4\times 3}$ псевдообратная $A^+$ имеет размер $3 \times 4$: матрицу нужно транспонировать и заменить каждый ненулевой диагональный элемент $a_{ii}$ на $1/a_{ii}$ с сохранением знака, а нули оставить нулями. Потеря минуса у $-1/5$ нарушит условие $AA^+A = A$, а отсутствие транспонирования даст несогласованные размеры.`
    },
    {
      type: "practice",
      question: String.raw`Вычислите псевдообратную матрицу $A^+$ для матрицы $A = \begin{pmatrix} 1 & 1 & 0 \\ 0 & 1 & 2 \end{pmatrix}$.`,
      options: [
        String.raw`$\frac{1}{9}\begin{pmatrix} 5 & -1 \\ 4 & 1 \\ -2 & 4 \end{pmatrix}$`,
        String.raw`$\frac{1}{9}\begin{pmatrix} 5 & 1 \\ 6 & 3 \\ 2 & 4 \end{pmatrix}$`,
        String.raw`$\frac{1}{9}\begin{pmatrix} 5 & 4 & -2 \\ -1 & 1 & 4 \end{pmatrix}$`,
        String.raw`$\frac{1}{11}\begin{pmatrix} 5 & -1 \\ 4 & 1 \\ -2 & 4 \end{pmatrix}$`
      ],
      correct: 0,
      explanation: String.raw`Строки матрицы $A$ линейно независимы ($\operatorname{rank}(A) = 2 = m$), поэтому применима формула полного строчного ранга $A^+ = A^\top (AA^\top)^{-1}$. Имеем $AA^\top = \begin{pmatrix} 2 & 1 \\ 1 & 5 \end{pmatrix}$, её определитель равен $2\cdot 5 - 1 = 9$, откуда $(AA^\top)^{-1} = \frac{1}{9}\begin{pmatrix} 5 & -1 \\ -1 & 2 \end{pmatrix}$. Умножая слева на $A^\top = \begin{pmatrix} 1 & 0 \\ 1 & 1 \\ 0 & 2 \end{pmatrix}$, получаем $\frac{1}{9}\begin{pmatrix} 5 & -1 \\ 4 & 1 \\ -2 & 4 \end{pmatrix}$.`
    },
    {
      type: "practice",
      question: String.raw`Найдите псевдообратную матрицу $A^+$ для матрицы ранга $1$, заданной как $A = \begin{pmatrix} 1 & 3 \\ 2 & 6 \\ -2 & -6 \end{pmatrix}$.`,
      options: [
        String.raw`$\frac{1}{30}\begin{pmatrix} 1 & 2 & -2 \\ 3 & 6 & -6 \end{pmatrix}$`,
        String.raw`$\frac{1}{90}\begin{pmatrix} 1 & 3 \\ 2 & 6 \\ -2 & -6 \end{pmatrix}$`,
        String.raw`$\frac{1}{19}\begin{pmatrix} 1 & 2 & -2 \\ 3 & 6 & -6 \end{pmatrix}$`,
        String.raw`$\frac{1}{90}\begin{pmatrix} 1 & 2 & -2 \\ 3 & 6 & -6 \end{pmatrix}$`
      ],
      correct: 3,
      explanation: String.raw`Запишем матрицу в скелетном виде $A = uv^\top$, где $u = (1, 2, -2)^\top$ и $v = (1, 3)^\top$. Тогда $\|u\|_2^2 = 1 + 4 + 4 = 9$, $\|v\|_2^2 = 1 + 9 = 10$. По формуле для одноранговой матрицы $(uv^\top)^+ = \frac{vu^\top}{\|u\|_2^2 \|v\|_2^2} = \frac{1}{9 \cdot 10} \begin{pmatrix} 1 \\ 3 \end{pmatrix}\begin{pmatrix} 1 & 2 & -2 \end{pmatrix} = \frac{1}{90}\begin{pmatrix} 1 & 2 & -2 \\ 3 & 6 & -6 \end{pmatrix}$. Типичные ошибки — сложить квадраты норм ($19$), забыть возвести норму в квадрат ($30$) или не транспонировать $A$.`
    },
    {
      type: "practice",
      question: String.raw`Вырожденная матрица $A = \begin{pmatrix} 1 & 0 & 1 \\ 0 & 1 & 1 \\ 1 & -1 & 0 \end{pmatrix}$ ранга $2$ допускает скелетное разложение $A = BC$, где $B = \begin{pmatrix} 1 & 0 \\ 0 & 1 \\ 1 & -1 \end{pmatrix}$ и $C = \begin{pmatrix} 1 & 0 & 1 \\ 0 & 1 & 1 \end{pmatrix}$. Вычислите $A^+$ по формуле $A^+ = C^*(CC^*)^{-1}(B^*B)^{-1}B^*$.`,
      options: [
        String.raw`$\frac{1}{9}\begin{pmatrix} 1 & 0 & 1 \\ 0 & 1 & -1 \\ 1 & 1 & 0 \end{pmatrix}$`,
        String.raw`$\frac{1}{3}\begin{pmatrix} 1 & 0 & 1 \\ 0 & 1 & -1 \\ 1 & 1 & 0 \end{pmatrix}$`,
        String.raw`$\frac{1}{3}\begin{pmatrix} 1 & 0 & 1 \\ 0 & 1 & 1 \\ 1 & -1 & 0 \end{pmatrix}$`,
        String.raw`$\frac{1}{9}\begin{pmatrix} 5 & -4 & 9 \\ -4 & 5 & -9 \\ 1 & 1 & 0 \end{pmatrix}$`
      ],
      correct: 1,
      explanation: String.raw`Вычисляем матрицы Грама: $CC^\top = \begin{pmatrix} 2 & 1 \\ 1 & 2 \end{pmatrix}$ и $B^\top B = \begin{pmatrix} 2 & -1 \\ -1 & 2 \end{pmatrix}$. Их определители равны $3$, поэтому $(CC^\top)^{-1} = \frac{1}{3}\begin{pmatrix} 2 & -1 \\ -1 & 2 \end{pmatrix}$ и $(B^\top B)^{-1} = \frac{1}{3}\begin{pmatrix} 2 & 1 \\ 1 & 2 \end{pmatrix}$. Их произведение равно $\frac{1}{9}\begin{pmatrix} 3 & 0 \\ 0 & 3 \end{pmatrix} = \frac{1}{3}I_2$, следовательно, $A^+ = \frac{1}{3}C^\top B^\top = \frac{1}{3}(BC)^\top = \frac{1}{3}A^\top$. Ошибка со знаком при обращении $B^\top B$ приводит к последнему варианту.`
    },
    {
      type: "practice",
      question: String.raw`Для какой из приведённых пар матриц $A$ и $B$ равенство $(AB)^+ = B^+A^+$ нарушается?`,
      options: [
        String.raw`$A = \begin{pmatrix} 1 \\ 0 \end{pmatrix}$ и $B = \begin{pmatrix} 1 & 1 \end{pmatrix}$.`,
        String.raw`$A = \begin{pmatrix} 1 & 0 \\ 0 & 1 \\ 0 & 0 \end{pmatrix}$ и $B = \begin{pmatrix} 1 & 2 \\ 2 & 4 \end{pmatrix}$.`,
        String.raw`$A = \begin{pmatrix} 1 & 1 \end{pmatrix}$ и $B = \begin{pmatrix} 1 \\ 0 \end{pmatrix}$.`,
        String.raw`$A = \begin{pmatrix} 1 & 1 \\ 0 & 1 \end{pmatrix}$ и $B = \begin{pmatrix} 0 & 1 \\ 1 & 0 \end{pmatrix}$.`
      ],
      correct: 2,
      explanation: String.raw`Для $A = (1, 1)$ и $B = (1, 0)^\top$ имеем $AB = (1)$, значит $(AB)^+ = (1)$. При этом $A^+ = \frac{1}{2}(1, 1)^\top$ и $B^+ = (1, 0)$, откуда $B^+A^+ = (1/2) \neq (1)$. В первом варианте у $A$ полный столбцовый ранг, а у $B$ — полный строчный; во втором у $A$ ортонормированные столбцы ($A^\top A = I_2$); в четвёртом обе матрицы обратимы — во всех этих трёх случаях равенство $(AB)^+ = B^+A^+$ гарантировано.`
    }
  ]
});