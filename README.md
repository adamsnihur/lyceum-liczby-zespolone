# Liczby Zespolone: Od Zera do Analizy Holomorficznej

Interaktywne kompendium i traktat pojęciowy z zakresu liczb zespolonych w standardzie **Lyceum Explainer**.

Strona wdrożona na GitHub Pages: [https://adamsnihur.github.io/lyceum-liczby-zespolone/](https://adamsnihur.github.io/lyceum-liczby-zespolone/)

## Ścieżka Dydaktyczna (10 Modułów)

1. **Wprowadzenie & Pętla Motion 60 FPS** - ewolucja wirującego fazora $e^{i\omega t}$ na okręgu jednostkowym i rzutowanie fal sinusoidalnych.
2. **Moduł 01: Casus Irreducibilis (Cardano & Bombelli)** - prawdziwa geneza liczb urojonych w równaniach sześciennych $x^3 = px + q$, gdzie wyróżnik $\Delta < 0$ wymagał liczb zespolonych do wyznaczenia 3 w pełni rzeczywistych pierwiastków.
3. **Moduł 02: Intuicja Geometryczna (Płaszczyzna Gaussa & Obrót o 90°)** - jednostka urojona $i$ jako operator obrotu o kąt prosty ($i^2 = -1$), przeciąganie punktu $z = a + bi$ kursorem, sprzężenie i transformacje.
4. **Moduł 03: Wzór Eulera i Najpiękniejsza Tożsamość** - wyprowadzenie $e^{i\varphi} = \cos\varphi + i\sin\varphi$, tożsamość $e^{i\pi} + 1 = 0$ oraz fenomen $i^i = e^{-\pi/2} \approx 0.20788 \in \mathbb{R}$.
5. **Moduł 04: Mnożenie & Spirala de Moivre'a** - mnożenie jako skalowanie modułów i sumowanie faz, generowanie spirali logarytmicznej potęg $z^n$.
6. **Moduł 05: Pierwiastki z Jedności $\mu_n$ i Symetrie Foremne** - geometryczne rozłożenie $n$ pierwiastków na okręgu tworzących wielokąty foremne z sumą wektorów równą 0.
7. **Moduł 06: Analiza Holomorficzna & Odwzorowania Konforemne** - warunki różniczkowalności zespolonej (równania Cauchy'ego-Riemanna) i zachowanie kątów prostych siatki współrzędnych.
8. **Moduł 07: Inżynieria Rzeczywista: Fazory w Obwodach RLC** - impedancja $Z = R + j(\omega L - 1/\omega C)$, badanie zjawiska rezonansu szeregowego i przesunięcia fazowego napięcia względem prądu.
9. **Moduł 08: Quiz Diagnostyczny** - 5 pytań weryfikujących pułapki teoretyczne z natychmiastowym feedbackiem i ponownym renderem KaTeX.
10. **Moduł 09: Implementacja w Pythonie (NumPy & DFT)** - wektorowy algorytm Dyskretnej Transformaty Fouriera w 15 linijkach.
11. **Moduł 10: Źródła Pierwotne & Bibliografia DOI** - kanoniczne prace (Cardano 1545, Bombelli 1572, Argand 1806, Gauss 1831, Hamilton 1837, Cauchy 1825).

## Uruchomienie i Testy

```bash
# Testy Playwright (0 błędów konsoli, multi-viewport 1440/768/375px, KaTeX gate)
uv run --with playwright python Lyceum/liczby-zespolone/verify_site.py

# Render klipu wideo MP4 1080p 60fps
uv run --with playwright python Lyceum/liczby-zespolone/render_video.py
```
