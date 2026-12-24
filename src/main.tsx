import biscuit from "./biscuit.svg";
import { Mail, CodeXml } from "lucide-react";
import { createRoot } from "react-dom/client";
import {
  FlaskConical,
  ArrowUpRight,
  ArrowLeft,
  Gem,
  Grid3X3,
  ShieldCheck,
  Info,
  X,
} from "lucide-react";
import { tools, route } from "./features/tools";
import { StoneAdvisor } from "./features/stone/StoneAdvisor";
import { Advisor } from "./features/bingo/Advisor";
import "./style.css";

const icons = { upgrade: Gem, bingo: Grid3X3, gear: ShieldCheck };
function Home() {
  return (
    <>
      <section className="hero">
        <div className="fan">
          <img src={biscuit} width="38" height="38" alt="" />
          쿠키런: 모험의 탑
        </div>
        <h1>모험의 탑 연구소</h1>
        <p>
          원석 가공과 이벤트, 장비 선택을 돕는
          <br /> 비공식 팬 제작 분석 도구입니다.
        </p>
      </section>
      <h2>분석 도구</h2>
      <div className="cards">
        {tools.map((tool) => {
          const Icon = icons[tool.id];
          return (
            <a
              className={"panel " + tool.id}
              href={base + tool.id + "/"}
              key={tool.id}
            >
              <div className="row">
                <span className="icon">
                  <Icon size={32} />
                </span>
                <ArrowUpRight color="#77768c" />
              </div>
              <h3>{tool.name}</h3>
              <p>{tool.description}</p>
              <div>
                {tool.id === "gear" ? (
                  <span className="badge">분석 준비 중</span>
                ) : (
                  <span className="badge live">확률 계산 가능</span>
                )}
              </div>
            </a>
          );
        })}
      </div>
    </>
  );
}

function Detail({ tool }: { tool: (typeof tools)[number] }) {
  return (
    <>
      <a className="back" href={base}>
        <ArrowLeft size={18} />
        홈으로
      </a>
      {tool.id === "bingo" ? (
        <Advisor />
      ) : tool.id === "upgrade" ? (
        <StoneAdvisor />
      ) : (
        <div className="details">
          <section className="panel">
            <span className="badge">분석 준비 중</span>
            <h1>{tool.name}</h1>
            <p>{tool.description}</p>
            <h3>입력 예정 항목</h3>
            <p>{tool.input}</p>
            <h3>제공 예정 결과</h3>
            <p>{tool.output}</p>
            <h3>데이터 필요</h3>
            <p>{tool.needed}</p>
            <p>출처 · 게임 버전 · 기준일 미확인</p>
          </section>
        </div>
      )}
    </>
  );
}

const base = import.meta.env.BASE_URL;
const tool = route(location.pathname.slice(base.length));
function App() {
  return (
    <>
      <header>
        <nav className="row">
          <a href={base} className="brand">
            <FlaskConical />
            Tower Lab
          </a>
          <button onClick={() => document.querySelector("dialog")?.showModal()}>
            <Info size={18} />
            연구소 안내
          </button>
        </nav>
      </header>
      <dialog aria-labelledby="about">
        <form method="dialog">
          <button aria-label="닫기">
            <X />
          </button>
        </form>
        <h2 id="about">연구소 안내</h2>
        <p>
          Tower Lab은 게임사와 무관한 비공식 팬 제작 도구입니다. 로그인이나 게임
          계정 연결이 필요 없습니다.
        </p>
        <p>
          게임 데이터 출처와 버전, 기준일은 검증 후 공개합니다. 빙고와
          시즈나이트 추천은 화면에 표시된 조건에 따른 계산입니다.
        </p>
      </dialog>
      <main tabIndex={-1}>{tool ? <Detail tool={tool} /> : <Home />}</main>
      <footer>
        <span>게임사와 무관한 비공식 팬 제작 도구입니다.</span>
        <a href="https://github.com/galler-ist">
          <CodeXml size={17} />
          GitHub · galler-ist
        </a>
        <a href="mailto:swghj0609@gmail.com">
          <Mail size={17} />
          swghj0609@gmail.com
        </a>
      </footer>
    </>
  );
}
function openPage() {
  const legacy =
    location.hash.startsWith("#/") && route(location.hash.slice(2));
  if (legacy) {
    location.replace(base + legacy.id + "/" + location.search);
    return;
  }
  document.title = (tool?.name ?? "모험의 탑 연구소") + " · Tower Lab";
  createRoot(document.getElementById("root")!).render(<App />);
}
openPage();
window.addEventListener("hashchange", () => {
  if (location.hash.startsWith("#/")) location.reload();
});
