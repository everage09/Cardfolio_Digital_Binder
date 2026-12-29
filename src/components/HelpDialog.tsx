import React, { useEffect } from 'react'

export const HELP_GUIDE_VERSION = '1'
const HELP_STORAGE_KEY = 'cardfolio-help-guide-version'

/** 현재 안내 버전을 이미 확인했는지 여부를 반환한다. */
export function hasSeenHelpGuide(): boolean {
  try {
    return localStorage.getItem(HELP_STORAGE_KEY) === HELP_GUIDE_VERSION
  } catch {
    return true
  }
}

/** 현재 안내 버전을 확인한 것으로 기록한다. */
export function markHelpGuideSeen(): void {
  try {
    localStorage.setItem(HELP_STORAGE_KEY, HELP_GUIDE_VERSION)
  } catch {
    // 스토리지 접근이 제한된 환경에서도 화면 동작은 유지한다.
  }
}

interface HelpDialogProps {
  onClose: () => void
}

const HELP_SECTIONS = [
  {
    icon: '🃏',
    title: '카드 조회 · 보유 수량 관리',
    items: [
      '드롭다운에서 부스터팩, 시리즈, 전체 카드 범위를 선택해 탐색할 수 있습니다.',
      '카드를 클릭하면 고화질 원본 이미지가 열리며, + / - 버튼 또는 숫자 입력으로 보유 수량을 기록합니다.',
      '보유 카드(1장 이상)는 풀컬러와 ×N 뱃지로, 미보유 카드는 흑백으로 표시됩니다. 여러 장을 선택해 한 번에 1장씩 추가할 수도 있습니다.',
    ],
  },
  {
    icon: '🔍',
    title: '아이돌 · 유닛 · 브랜드 검색',
    items: [
      '아이돌 이름(한국어·일본어·영문·별명), 유닛명, 브랜드명(예: 샤이니 컬러즈, 밀리언라이브, 올스타즈)으로 검색할 수 있습니다.',
      '쉼표(,)로 여러 검색어를 한 번에 입력할 수 있으며, 단체 카드 포함 여부를 선택할 수 있습니다.',
    ],
  },
  {
    icon: '♥',
    title: '위시 리스트 · 인쇄 / PDF 저장',
    items: [
      '카드 우측 상단 ♡ 버튼이나 상세 모달에서 위시 리스트에 담고 목표 수량을 관리할 수 있습니다.',
      '위시 리스트 화면에서 정렬·검색 후 [인쇄 / PDF 저장] 버튼으로 팩별 정리본을 출력하거나 PDF로 저장할 수 있습니다.',
    ],
  },
  {
    icon: '💾',
    title: '데이터 저장 및 백업 안내',
    items: [
      '별도 서버나 로그인 없이 모든 기록은 현재 브라우저(localStorage)에만 저장됩니다.',
      '기기 변경, 시크릿 모드, 브라우저 데이터 삭제 시 기록이 사라질 수 있으므로 상단 💾 버튼으로 주기적인 JSON 백업을 권장합니다.',
    ],
  },
] as const

export const HelpDialog: React.FC<HelpDialogProps> = ({ onClose }) => {
  useEffect(() => {
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [onClose])

  const handleOverlayClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) onClose()
  }

  return (
    <div
      className="modal-overlay"
      onClick={handleOverlayClick}
      role="dialog"
      aria-modal="true"
      aria-labelledby="help-dialog-title"
    >
      <div className="help-dialog">
        <div className="help-dialog-header">
          <div>
            <h2 id="help-dialog-title" className="help-dialog-title">Cardfolio Binder 사용 안내</h2>
            <p className="help-dialog-subtitle">아이돌마스터 카드폴리오 수집·위시리스트 관리 가이드</p>
          </div>
          <button
            type="button"
            className="data-transfer-close-btn"
            onClick={onClose}
            aria-label="도움말 닫기"
          >
            ✕
          </button>
        </div>

        <div className="help-dialog-body">
          {HELP_SECTIONS.map((section) => (
            <section key={section.title} className="help-section-card">
              <div className="help-section-head">
                <span className="help-section-icon" aria-hidden="true">{section.icon}</span>
                <h3>{section.title}</h3>
              </div>
              <ul className="help-section-list">
                {section.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>
          ))}
        </div>

        <div className="help-dialog-footer">
          <span className="help-dialog-hint">상단 ? 버튼을 누르면 언제든 다시 볼 수 있습니다.</span>
          <button type="button" className="data-transfer-btn primary" onClick={onClose}>
            확인
          </button>
        </div>
      </div>
    </div>
  )
}
