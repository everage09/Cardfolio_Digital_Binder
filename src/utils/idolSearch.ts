import { Idol } from '../types/idol'
import searchGroupData from '../data/idol-search-groups.json'
import unitData from '../data/idol-units.json'
import refractionsData from '../data/shiny-refractions.json'

export const idolSearchGroups = searchGroupData.groups

function normalizeSearch(value: string): string {
  return value.normalize('NFKC').toLowerCase().replace(/\s+/g, '')
}

export interface IdolSearchSuggestion {
  id: string
  value: string
  description: string
}

const searchSeparators = /[,，、]/

export function splitIdolSearchQuery(query: string): string[] {
  return query.split(searchSeparators).map((term) => term.trim()).filter(Boolean)
}

export function replaceLastSearchTerm(query: string, nextValue: string): string {
  const separatorIndex = Math.max(query.lastIndexOf(','), query.lastIndexOf('，'), query.lastIndexOf('、'))
  return separatorIndex < 0 ? nextValue : `${query.slice(0, separatorIndex + 1)} ${nextValue}`
}

interface BrandSearchDefinition {
  id: string
  name: string
  series: string
  aliases: string[]
  descriptionLabel: string
  extraMatch?: (idol: Idol) => boolean
}

const brandDefinitions: readonly BrandSearchDefinition[] = [
  {
    id: 'imas',
    name: '아이돌마스터',
    series: '아이돌마스터',
    aliases: [
      '아이돌마스터 올스타즈', '올스타즈', '765', '765프로', '765PRO', '765올스타즈', '765AS', 'AS',
      'アイドルマスター', '765プロ', 'オールスターズ', 'THE IDOLM@STER',
    ],
    descriptionLabel: '아이돌마스터 (765 올스타즈)',
  },
  {
    id: 'cg',
    name: '신데렐라 걸즈',
    series: '아이돌마스터 신데렐라 걸즈',
    aliases: [
      '아이돌마스터 신데렐라 걸즈', '신데마스', '데레마스', '데레', 'CG',
      'シンデレラガールズ', 'デレマス', 'CINDERELLA GIRLS',
    ],
    descriptionLabel: 'アイドルマスター シンデレラガールズ',
  },
  {
    id: 'ml',
    name: '밀리언라이브',
    series: '아이돌마스터 밀리언라이브',
    aliases: [
      '아이돌마스터 밀리언라이브', '밀리언', '밀리마스', '밀리', 'ML',
      'ミリオンライブ', 'ミリオンライブ！', 'ミリマス', 'MILLION LIVE',
    ],
    descriptionLabel: 'アイドルマスター ミリオンライブ！',
    // 밀리언라이브 정규팩에 등장하는 765 올스타즈 13인을 함께 포함한다.
    extraMatch: (idol) => idol.series === '아이돌마스터' && !idol.isStaff,
  },
  {
    id: 'sidem',
    name: 'SIDE M',
    series: '아이돌마스터 SIDE M',
    aliases: [
      '아이돌마스터 SIDE M', '아이돌마스터 사이드엠', '사이드엠', '사이드M', '사이마스',
      'SideM', 'Mマス', 'サイドエム', 'アイドルマスター SideM',
    ],
    descriptionLabel: 'アイドルマスター SideM',
  },
  {
    id: 'sc',
    name: '샤이니 컬러즈',
    series: '아이돌마스터 샤이니 컬러즈',
    aliases: [
      '아이돌마스터 샤이니 컬러즈', '샤니마스', '샤니', 'SC',
      'シャイニーカラーズ', 'シャニマス', 'SHINY COLORS',
    ],
    descriptionLabel: 'アイドルマスター シャイニーカラーズ',
  },
  {
    id: 'gkmas',
    name: '학원 아이돌마스터',
    series: '학원 아이돌마스터',
    aliases: ['학마스', '가쿠마스', 'Gakuen', 'gkmas', '学園アイドルマスター', '学マス'],
    descriptionLabel: '学園アイドルマスター',
  },
  {
    id: 'valiv',
    name: 'vα-liv',
    series: 'vα-liv',
    aliases: ['브이아라이브', 'ヴイアラ', 'va-liv'],
    descriptionLabel: 'vα-liv',
  },
  {
    id: 'starlit',
    name: '스탈릿 시즌',
    series: '아이돌마스터 스탈릿 시즌',
    aliases: ['아이돌마스터 스탈릿 시즌', '스탈릿', '스타마스', 'スターリットシーズン', 'スタマス'],
    descriptionLabel: 'アイドルマスター スターリットシーズン',
  },
  {
    id: '961',
    name: '961 프로덕션',
    series: '아이돌마스터 961 프로덕션',
    aliases: ['아이돌마스터 961 프로덕션', '961프로', '961', '961プロダクション', '961プロ'],
    descriptionLabel: '961プロダクション',
  },
  {
    id: 'ds',
    name: '디어리 스타즈',
    series: '아이돌마스터 디어리 스타즈',
    aliases: ['아이돌마스터 디어리 스타즈', 'DS', 'ディアリースターズ'],
    descriptionLabel: 'アイドルマスター ディアリースターズ',
  },
]

function getSearchGroups(idols: readonly Idol[]) {
  const brandGroups = brandDefinitions
    .map((brand) => {
      const idolIds = idols
        .filter((idol) => idol.series === brand.series || brand.extraMatch?.(idol))
        .map((idol) => idol.id)
      const suffix = brand.id === 'ml' ? ' (올스타즈 포함)' : ''
      return {
        id: `brand-${brand.id}`,
        name: brand.name,
        aliases: brand.aliases,
        description: `${brand.descriptionLabel} · ${idolIds.length}명${suffix}`,
        idolIds,
      }
    })
    .filter((group) => group.idolIds.length > 0)

  return [
    ...brandGroups,
    ...unitData.units.map((unit) => ({
      id: `unit-${unit.id}`,
      name: unit.nameKo,
      aliases: [unit.nameJa, ...unit.aliases],
      description: `${unit.nameJa} · ${unit.series}`,
      idolIds: idols.filter((idol) => idol.series === unit.series && idol.unit === unit.unit).map((idol) => idol.id),
    })).filter((unit) => unit.idolIds.length > 0),
    ...refractionsData.groups.map((group) => ({
      id: `refractions-${group.id}`,
      name: group.nameKo,
      aliases: [group.name, group.nameJa, ...group.aliases],
      description: `${group.nameJa} · PJ: REFRAC7IONS`,
      idolIds: group.idolIds,
    })),
    {
      id: 'project-refractions',
      name: refractionsData.project.nameKo,
      aliases: [refractionsData.project.nameJa, ...refractionsData.project.aliases],
      description: 'PJ: REFRAC7IONS · 7개 그룹 28명',
      idolIds: refractionsData.groups.flatMap((group) => group.idolIds),
    },
    ...idolSearchGroups,
  ]
}

export function getIdolSearchSuggestions(idols: readonly Idol[], query: string): IdolSearchSuggestion[] {
  const terms = query.split(searchSeparators)
  const normalizedQuery = normalizeSearch(terms[terms.length - 1] ?? '')
  return [
    ...idols
      .filter((idol) => [idol.nameKo, idol.nameJa, ...idol.aliases]
        .some((name) => normalizeSearch(name).includes(normalizedQuery)))
      .map((idol) => ({ id: `idol-${idol.id}`, value: idol.nameKo, description: `${idol.nameJa} · ${idol.series}` })),
    ...getSearchGroups(idols)
      .filter((group) => [group.name, ...group.aliases]
        .some((name) => normalizeSearch(name).includes(normalizedQuery)))
      .map((group) => ({ id: `group-${group.id}`, value: group.name, description: group.description })),
  ]
}

export function findMatchingIdolIds(idols: readonly Idol[], query: string): Set<string> {
  const groups = getSearchGroups(idols)
  const matches = new Set<string>()
  for (const term of splitIdolSearchQuery(query)) {
    const normalizedTerm = normalizeSearch(term)
    const matchingGroups = groups.filter((group) =>
      [group.name, ...group.aliases].some((name) => normalizeSearch(name) === normalizedTerm),
    )
    // W 등 짧은 유닛명이 이름 별칭의 일부와 겹쳐도 해당 유닛만 검색한다.
    if (matchingGroups.length) {
      matchingGroups.forEach((group) => group.idolIds.forEach((id) => matches.add(id)))
    } else {
      idols.forEach((idol) => {
        if ([idol.nameKo, idol.nameJa, ...idol.aliases].some((name) => normalizeSearch(name).includes(normalizedTerm))) {
          matches.add(idol.id)
        }
      })
    }
  }
  return new Set(idols.filter((idol) => matches.has(idol.id)).map((idol) => idol.id))
}
