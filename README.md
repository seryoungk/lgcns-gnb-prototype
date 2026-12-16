# LG CNS GNB 메가메뉴 프로토타입

HTML/CSS/Vanilla JS 프로토타입. 빌드 과정과 의존성이 없다. 상세 요건은 [SPEC.md](SPEC.md) 참고.

## 실행

메뉴를 JSON에서 불러오므로 `index.html`을 더블클릭하면 동작하지 않는다. 로컬 서버로 연다.

```
npx serve .
```

또는 VS Code Live Server를 사용한다. 영문 레이아웃 확인은 주소 뒤에 `?lang=en`.

## 구조

| 경로 | 내용 |
|---|---|
| `css/tokens.css` | 디자인 토큰 (운영 변수명 그대로) |
| `css/gnb.css` | GNB 스타일 (BEM) |
| `js/gnb.js` | 렌더(AEM에서는 HTL로 대체)와 동작을 분리 |
| `data/gnb.{lang}.json` | 메뉴 데이터. `en`은 레이아웃 확인용 더미 |

동작 코드는 클래스가 아니라 `data-gnb-*` 속성에만 의존한다. AEM으로 옮길 때 HTL에서 같은 속성을 출력하면 된다.
