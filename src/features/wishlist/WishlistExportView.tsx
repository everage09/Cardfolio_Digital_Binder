import React, { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Card } from '../../types/card'

interface WishedCardItem {
  card: Card
  packName: string
}

/** 팩 이름으로 그룹화 */
function groupByPack(
  wishedCards: WishedCardItem[],
): { packName: string; cards: WishedCardItem[] }[] {
  const groups: { packName: string; cards: WishedCardItem[] }[] = []
  for (const item of wishedCards) {
    const last = groups[groups.length - 1]
    if (last && last.packName === item.packName) {
      last.cards.push(item)
    } else {
      groups.push({ packName: item.packName, cards: [item] })
    }
  }
  return groups
}

/** 레어도 뱃지 색상 */
function rarityBadgeStyle(rarity?: string): React.CSSProperties {
  const map: Record<string, { bg: string; color: string }> = {
    N: { bg: '#4b5563', color: '#e5e7eb' },
    R: { bg: '#1d6ed8', color: '#ffffff' },
    SR: { bg: '#7c3aed', color: '#ffffff' },
    SSR: { bg: '#b45309', color: '#fde68a' },
    MR: { bg: '#be123c', color: '#fecdd3' },
    'MR+': { bg: '#7c3aed', color: '#e9d5ff' },
    MLR: { bg: '#0369a1', color: '#bae6fd' },
    PSR: { bg: '#b45309', color: '#fef3c7' },
    CGR: { bg: '#0f766e', color: '#99f6e4' },
    BCGR: { bg: '#c2410c', color: '#fed7aa' },
    CP: { bg: '#4338ca', color: '#c7d2fe' },
    SEC: { bg: '#a16207', color: '#fef08a' },
  }
  const s = rarity ? (map[rarity] ?? { bg: '#374151', color: '#d1d5db' }) : { bg: '#374151', color: '#d1d5db' }
  return { background: s.bg, color: s.color }
}

interface WishlistPrintModalProps {
  wishedCards: WishedCardItem[]
  wishes: Record<string, number>
  searchQuery?: string
  onClose: () => void
}

export const WishlistPrintModal: React.FC<WishlistPrintModalProps> = ({
  wishedCards,
  wishes,
  searchQuery,
  onClose,
}) => {
  const sheetRef = useRef<HTMLDivElement>(null)
  const [settledIds, setSettledIds] = useState<Set<string>>(() => new Set())
  const [failedIds, setFailedIds] = useState<Set<string>>(() => new Set())

  const groups = useMemo(() => groupByPack(wishedCards), [wishedCards])
  const totalCount = wishedCards.length
  const totalQty = useMemo(
    () => wishedCards.reduce((sum, item) => sum + (wishes[item.card.id] ?? 1), 0),
    [wishedCards, wishes],
  )
  const todayStr = useMemo(() => new Date().toISOString().slice(0, 10), [])

  // body 인쇄 전용 클래스 및 스크롤 잠금
  useEffect(() => {
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    document.body.classList.add('is-printing-wishlist')
    return () => {
      document.body.style.overflow = previousOverflow
      document.body.classList.remove('is-printing-wishlist')
    }
  }, [])

  // ESC 키로 닫기
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onClose])

  // 캐시 등으로 이미 로드 완료된 <img> 상태 동기화
  useEffect(() => {
    const sheet = sheetRef.current
    if (!sheet) return
    const imgs = Array.from(sheet.querySelectorAll<HTMLImageElement>('img[data-card-id]'))
    const alreadyDone: string[] = []
    const alreadyFailed: string[] = []
    for (const img of imgs) {
      const cardId = img.dataset.cardId
      if (!cardId || !img.complete) continue
      alreadyDone.push(cardId)
      if (img.naturalWidth === 0) alreadyFailed.push(cardId)
    }
    if (alreadyDone.length > 0) {
      setSettledIds((prev) => {
        const next = new Set(prev)
        alreadyDone.forEach((id) => next.add(id))
        return next
      })
    }
    if (alreadyFailed.length > 0) {
      setFailedIds((prev) => {
        const next = new Set(prev)
        alreadyFailed.forEach((id) => next.add(id))
        return next
      })
    }
  }, [wishedCards])

  const markSettled = (cardId: string, failed = false) => {
    setSettledIds((prev) => {
      if (prev.has(cardId)) return prev
      const next = new Set(prev)
      next.add(cardId)
      return next
    })
    if (failed) {
      setFailedIds((prev) => {
        if (prev.has(cardId)) return prev
        const next = new Set(prev)
        next.add(cardId)
        return next
      })
    }
  }

  const loadedCount = settledIds.size
  const isAllSettled = loadedCount >= totalCount

  const handlePrint = () => {
    window.print()
  }

  const handleOverlayClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) onClose()
  }

  return createPortal(
    <div
      className="wishlist-print-overlay"
      onClick={handleOverlayClick}
      role="dialog"
      aria-modal="true"
      aria-label="위시 리스트 인쇄 및 PDF 미리보기"
    >
      <div className="wishlist-print-container">
        {/* 상단 컨트롤 바 (인쇄 시 숨김) */}
        <div className="wishlist-print-toolbar no-print">
          <div className="wishlist-print-toolbar-info">
            <div className="wishlist-print-toolbar-title-row">
              <h2>인쇄 / PDF 저장 미리보기</h2>
              <span className={`wishlist-print-status ${isAllSettled ? 'ready' : 'loading'}`}>
                {isAllSettled
                  ? failedIds.size > 0
                    ? `준비 완료 (실패 ${failedIds.size}장)`
                    : '모든 이미지 준비 완료'
                  : `이미지 불러오는 중 (${loadedCount}/${totalCount})`}
              </span>
            </div>
            <p className="wishlist-print-hint">
              인쇄 창에서 대상을 <strong>‘PDF로 저장’</strong>으로 선택하면 PDF 파일로 저장할 수 있습니다.
            </p>
          </div>
          <div className="wishlist-print-toolbar-actions">
            <button
              type="button"
              className="wishlist-print-action-btn primary"
              onClick={handlePrint}
            >
              🖨 인쇄 / PDF 저장
            </button>
            <button
              type="button"
              className="wishlist-print-action-btn secondary"
              onClick={onClose}
            >
              닫기
            </button>
          </div>
        </div>

        {/* 실제 인쇄·PDF 용지 영역 */}
        <div className="wishlist-print-scroll">
          <div ref={sheetRef} className="wishlist-print-sheet">
            <header className="wishlist-print-sheet-header">
              <div>
                <h1 className="wishlist-print-sheet-title">Cardfolio Binder 위시 리스트</h1>
                {searchQuery && (
                  <p className="wishlist-print-sheet-filter">
                    검색 필터: “{searchQuery}”
                  </p>
                )}
              </div>
              <div className="wishlist-print-sheet-meta">
                <span>{todayStr}</span>
                <span>
                  {totalCount}종 · 목표 총 {totalQty}장
                </span>
              </div>
            </header>

            {groups.map((group) => (
              <section key={group.packName} className="wishlist-print-pack">
                <div className="wishlist-print-pack-header">
                  <span>{group.packName}</span>
                  <span className="wishlist-print-pack-count">{group.cards.length}종</span>
                </div>

                <div className="wishlist-print-grid">
                  {group.cards.map(({ card }) => {
                    const targetQty = wishes[card.id] ?? 1
                    const isFailed = failedIds.has(card.id)
                    return (
                      <div key={card.id} className="wishlist-print-card">
                        {isFailed ? (
                          <div className="wishlist-print-card-error">
                            <span>이미지 로드 실패</span>
                          </div>
                        ) : (
                          <img
                            data-card-id={card.id}
                            src={card.imagePath}
                            alt=""
                            loading="eager"
                            decoding="sync"
                            onLoad={() => markSettled(card.id, false)}
                            onError={() => markSettled(card.id, true)}
                          />
                        )}

                        {card.rarity && (
                          <div
                            className="wishlist-print-rarity-badge"
                            style={rarityBadgeStyle(card.rarity)}
                          >
                            {card.rarity}
                          </div>
                        )}

                        <div className="wishlist-print-qty-badge">
                          {targetQty}
                        </div>
                      </div>
                    )
                  })}
                </div>
              </section>
            ))}
          </div>
        </div>
      </div>
    </div>,
    document.body,
  )
}
