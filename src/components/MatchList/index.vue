<template>
  <div class="league-list">
    <section v-for="group in groups" :key="group.key" class="league-group">
      <header class="league-group-header">
        <img v-if="group.emblem" :src="group.emblem" alt="" loading="lazy" />
        <span class="league-name">{{ group.name }}</span>
        <span class="league-count">{{ group.matches.length }}</span>
      </header>
      <match-card
        v-for="match in group.matches"
        :key="match.id"
        :match="match"
        @click="(id: number) => emit('click', id)"
      />
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import MatchCard from '@/components/MatchCard/index.vue'

const props = defineProps<{
  matches: any[]
}>()

const emit = defineEmits<{
  click: [id: number]
}>()

interface Group {
  key: string
  name: string
  emblem: string | null
  matches: any[]
}

// Group by league, keeping the order in which each league first appears.
const groups = computed<Group[]>(() => {
  const map = new Map<string, Group>()
  for (const m of props.matches || []) {
    const key = String(m.competition?.id ?? m.competition?.name ?? 'other')
    let g = map.get(key)
    if (!g) {
      g = { key, name: m.competition?.name || '', emblem: m.competition?.emblem || null, matches: [] }
      map.set(key, g)
    }
    g.matches.push(m)
  }
  const out = Array.from(map.values())
  out.forEach(g => g.matches.sort((a, b) => new Date(a.utcDate).getTime() - new Date(b.utcDate).getTime()))
  return out
})
</script>
