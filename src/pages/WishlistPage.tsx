import React, { useState, useMemo, useRef } from 'react'
import { CardsData, Card } from '../types/card'
import { CardModal } from '../components/CardModal'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { IdolSearch } from '../components/IdolSearch'
import idolData from '../data/idol.json'
import { findMatchingIdolIds, splitIdolSearchQuery } from '../utils/idolSearch'
import { useWishlistStore, WishlistSortMode } from '../stores/useWishlistStore'
import { WishlistGrid } from '../features/wishlist/WishlistGrid'
import { WishlistPrintModal } from '../features/wishlist/WishlistExportView'
import { getSortedPacks } from '../utils/packCategories'
import { sortWishedCards, WishedCardItem } from '../utils/wishlistSort'

interface WishlistPageProps {
  data: CardsData
}

export const WishlistPage: React.FC<WishlistPageProps> = ({ data }) => {
  const [selectedCard, setSelectedCard] = useState<Card | null>(null)
  const [isPrintOpen, setIsPrintOpen] = useState(false)
  const [isClearDialogOpen, setIsClearDialogOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const titleRef = useRef<HTMLHeadingElement>(null)
  const clearButtonRef = useRef<HTMLButtonElement>(null)
  const wishes = useWishlistStore((state) => state.wishes)
  const sortMode = useWishlistStore((state) => state.sortMode)
  const setSortMode = useWishlistStore((state) => state.setSortMode)
  const clearWishlist = useWishlistStore((state) => state.clearWishlist)

  // 7대 시리즈 공식 순서로 정렬된 팩 목록
  const sortedPacks = useMemo(() => getSortedPacks(data.packs), [data.packs])

  // 위시리스트에 있는 카드를 정렬된 팩 목록에서 수집 (팩 순서 유지)
  const wishedCards = useMemo(() => {
    const result: WishedCardItem[] = []
    sortedPacks.forEach((pack, packIndex) => {
      for (const card of pack.cards) {
        if (card.id in wishes) {
          result.push({ card, packName: pack.name, packIndex })
        }
      }
    })
    return result
  }, [sortedPacks, wishes])

  const wishCount = wishedCards.length
  const isSearching = splitIdolSearchQuery(searchQuery).length > 0
  const hasIdolData = useMemo(
    () => wishedCards.some((item) => item.card.idolIds?.length),
    [wishedCards],
  )
  const matchingIdolIds = useMemo(
    () => findMatchingIdolIds(idolData.idols, searchQuery),
    [searchQuery],
  )

  // 검색어 필터링 (단체 카드는 항상 포함)
  const filteredWishedCards = useMemo(() => {
    if (!isSearching) return wishedCards
    return wishedCards.filter((item) =>
      item.card.idolIds?.some((id) => matchingIdolIds.has(id)),
    )
  }, [wishedCards, isSearching, matchingIdolIds])

  // 사용자가 선택한 정렬 기준에 따라 화면 표시용 목록 정렬
  const displayedCards = useMemo(() => {
    return sortWishedCards(filteredWishedCards, sortMode)
  }, [filteredWishedCards, sortMode])

  // 인쇄·PDF 출력 시에는 검색 중이면 검색된 카드만, 아니면 전체 카드를 팩 순서대로 유지
  const exportCards = isSearching ? filteredWishedCards : wishedCards

  return (
    <div className="wishlist-page">
      <section className="wishlist-dashboard">
        {wishCount > 0 && (
          <div className="wishlist-search-row">
            <IdolSearch
              idols={idolData.idols}
              value={searchQuery}
              onChange={setSearchQuery}
              hasIdolData={hasIdolData}
              scopeName="위시 리스트"
            />
          </div>
        )}

        <div className="wishlist-header-bar">
          <div className="wishlist-title-area">
            <h2 ref={titleRef} tabIndex={-1} className="wishlist-title">위시 리스트</h2>
            <span className="wishlist-count-badge">
              {isSearching ? `${filteredWishedCards.length} / ${wishCount}장` : `${wishCount}장`}
            </span>
          </div>
          <div className="wishlist-header-actions">
            {filteredWishedCards.length > 0 && (
              <>
                {/* 정렬 드롭다운: [이미지로 저장] 왼쪽에 배치 */}
                <div className="sort-control-group wishlist-sort-control">
                  <label htmlFor="wishlist-sort-select" className="sort-label">
                    정렬
                  </label>
                  <div className="sort-select-wrapper">
                    <select
                      id="wishlist-sort-select"
                      className="sort-select"
                      value={sortMode}
                      onChange={(e) => setSortMode(e.target.value as WishlistSortMode)}
                    >
                      <option value="pack">부스터 팩 순</option>
                      <option value="rarity-desc">등급 높은 순</option>
                      <option value="rarity-asc">등급 낮은 순</option>
                      <option value="idol-ko">아이돌 이름순 (가나다)</option>
                      <option value="idol-ja">아이돌 이름순 (가나순)</option>
                    </select>
                  </div>
                </div>

                <button
                  type="button"
                  className="wishlist-export-btn"
                  onClick={() => setIsPrintOpen(true)}
                  title={isSearching ? '검색된 위시 카드를 인쇄 또는 PDF로 저장' : '위시 리스트를 인쇄 또는 PDF로 저장'}
                >
                  🖨 인쇄 / PDF 저장
                </button>
              </>
            )}
            {wishCount > 0 && (
              <button
                ref={clearButtonRef}
                className="wishlist-clear-btn"
                onClick={() => setIsClearDialogOpen(true)}
              >
                전체 삭제
              </button>
            )}
          </div>
        </div>

        {isSearching && (
          <div className="idol-search-results wishlist-search-results" role="status" aria-live="polite">
            <span>
              <strong>“{searchQuery.trim()}”</strong> 검색 결과 <strong>{filteredWishedCards.length}장</strong> / 전체 {wishCount}장
            </span>
            <div className="result-actions">
              <button type="button" onClick={() => setSearchQuery('')}>검색 해제</button>
            </div>
          </div>
        )}
      </section>

      {wishCount === 0 ? (
        <div className="wishlist-empty-state">
          <div className="wishlist-empty-icon">♡</div>
          <p className="wishlist-empty-text">위시 리스트가 비어 있어요.</p>
          <p className="wishlist-empty-hint">
            카드 목록 화면에서 카드를 클릭한 뒤 ♡ 버튼을 눌러 추가해 보세요.
          </p>
        </div>
      ) : filteredWishedCards.length === 0 ? (
        <div className="empty-state idol-search-empty">
          <p>“{searchQuery.trim()}” 검색 결과에 해당하는 위시 카드가 없습니다.</p>
          <button type="button" onClick={() => setSearchQuery('')}>검색 해제</button>
        </div>
      ) : (
        <WishlistGrid
          wishedCards={displayedCards}
          onSelectCard={(card) => setSelectedCard(card)}
        />
      )}

      <CardModal card={selectedCard} onClose={() => setSelectedCard(null)} />
      {isPrintOpen && (
        <WishlistPrintModal
          wishedCards={exportCards}
          wishes={wishes}
          searchQuery={isSearching ? searchQuery.trim() : undefined}
          onClose={() => setIsPrintOpen(false)}
        />
      )}
      {isClearDialogOpen && (
        <ConfirmDialog
          title="위시 리스트를 모두 비울까요?"
          description={`등록된 ${Object.keys(wishes).length.toLocaleString('ko-KR')}종의 카드와 목표 수량이 삭제됩니다. 삭제한 위시 리스트는 복구할 수 없습니다.`}
          confirmLabel="전체 삭제"
          onCancel={() => {
            setIsClearDialogOpen(false)
            requestAnimationFrame(() => clearButtonRef.current?.focus({ preventScroll: true }))
          }}
          onConfirm={() => {
            clearWishlist()
            setIsClearDialogOpen(false)
            requestAnimationFrame(() => titleRef.current?.focus({ preventScroll: true }))
          }}
        />
      )}
    </div>
  )
}
