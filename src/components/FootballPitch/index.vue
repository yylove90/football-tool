<template>
  <div class="pitch-container" :style="{ backgroundColor: bgColor }">
    <svg class="pitch-svg" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet">
      <!-- Pitch background -->
      <rect x="0" y="0" width="100" height="100" :fill="bgColor" />

      <!-- Pitch markings -->
      <rect x="2" y="2" width="96" height="96" fill="none" stroke="white" stroke-width="0.5" />

      <!-- Center line -->
      <line x1="2" y1="50" x2="98" y2="50" stroke="white" stroke-width="0.3" />

      <!-- Center circle -->
      <circle cx="50" cy="50" r="10" fill="none" stroke="white" stroke-width="0.3" />
      <circle cx="50" cy="50" r="0.8" fill="white" />

      <!-- Penalty areas -->
      <rect x="17" y="2" width="66" height="16" fill="none" stroke="white" stroke-width="0.3" />
      <rect x="17" y="82" width="66" height="16" fill="none" stroke="white" stroke-width="0.3" />

      <!-- Goal areas -->
      <rect x="32" y="2" width="36" height="6" fill="none" stroke="white" stroke-width="0.3" />
      <rect x="32" y="92" width="36" height="6" fill="none" stroke="white" stroke-width="0.3" />

      <!-- Penalty spots -->
      <circle cx="50" cy="12" r="0.5" fill="white" />
      <circle cx="50" cy="88" r="0.5" fill="white" />

      <!-- Penalty arcs -->
      <path d="M 38 18 Q 50 24 62 18" fill="none" stroke="white" stroke-width="0.3" />
      <path d="M 38 82 Q 50 76 62 82" fill="none" stroke="white" stroke-width="0.3" />

      <!-- Corner arcs -->
      <path d="M 2 4 Q 4 2 2 2" fill="none" stroke="white" stroke-width="0.2" />
      <path d="M 98 4 Q 96 2 98 2" fill="none" stroke="white" stroke-width="0.2" />
      <path d="M 2 96 Q 4 98 2 98" fill="none" stroke="white" stroke-width="0.2" />
      <path d="M 98 96 Q 96 98 98 98" fill="none" stroke="white" stroke-width="0.2" />

      <!-- Goals -->
      <rect x="40" y="0" width="20" height="2" fill="none" stroke="white" stroke-width="0.4" />
      <rect x="40" y="98" width="20" height="2" fill="none" stroke="white" stroke-width="0.4" />
    </svg>

    <!-- Player positions -->
    <div class="players-overlay">
      <div
        v-for="(pos, index) in allPositions"
        :key="index"
        class="player-slot"
        :style="{ left: pos.x + '%', top: pos.y + '%' }"
        :class="{ 'has-player': pos.player, 'is-coach': pos.isCoach }"
        @click="$emit('slotClick', pos.index)"
      >
        <div v-if="pos.player" class="player-marker">
          <img
            v-if="pos.player.photo"
            :src="pos.player.photo"
            class="player-photo"
            :alt="pos.player.name"
            @error="handleImageError"
          />
          <div v-else class="player-avatar">
            {{ pos.player.name.charAt(0) }}
          </div>
          <div class="player-label">{{ pos.player.name }}</div>
        </div>
        <div v-else class="empty-slot">
          <div class="slot-number">{{ pos.label }}</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useDreamTeamStore, FORMATIONS } from '@/stores/dreamTeam'
import type { DreamPlayer, DreamCoach } from '@/stores/dreamTeam'

defineEmits<{
  slotClick: [index: number]
}>()

const dreamTeamStore = useDreamTeamStore()

const bgColor = computed(() => dreamTeamStore.bgColor)

const allPositions = computed(() => {
  const formation = FORMATIONS[dreamTeamStore.formation]
  const result: {
    x: number
    y: number
    player: DreamPlayer | DreamCoach | null
    label: string
    index: number
    isCoach: boolean
  }[] = []

  // GK
  result.push({
    x: formation.GK.x,
    y: formation.GK.y,
    player: dreamTeamStore.players[0],
    label: 'GK',
    index: 0,
    isCoach: false
  })

  // DEF
  formation.DEF.forEach((pos, i) => {
    result.push({
      x: pos.x,
      y: pos.y,
      player: dreamTeamStore.players[1 + i],
      label: `D${i + 1}`,
      index: 1 + i,
      isCoach: false
    })
  })

  // MID
  formation.MID.forEach((pos, i) => {
    const idx = 1 + formation.DEF.length + i
    result.push({
      x: pos.x,
      y: pos.y,
      player: dreamTeamStore.players[idx],
      label: `M${i + 1}`,
      index: idx,
      isCoach: false
    })
  })

  // FWD
  formation.FWD.forEach((pos, i) => {
    const idx = 1 + formation.DEF.length + formation.MID.length + i
    result.push({
      x: pos.x,
      y: pos.y,
      player: dreamTeamStore.players[idx],
      label: `F${i + 1}`,
      index: idx,
      isCoach: false
    })
  })

  return result
})

const handleImageError = (e: Event) => {
  const img = e.target as HTMLImageElement
  img.style.display = 'none'
}
</script>

<style scoped lang="scss">
.pitch-container {
  position: relative;
  width: 100%;
  max-width: 500px;
  margin: 0 auto;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
}

.pitch-svg {
  display: block;
  width: 100%;
  height: auto;
}

.players-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
}

.player-slot {
  position: absolute;
  transform: translate(-50%, -50%);
  cursor: pointer;
  z-index: 10;

  &:hover {
    z-index: 20;
  }
}

.player-marker {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
}

.player-photo {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  border: 2px solid white;
  object-fit: cover;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.4);
  background: #1a1a2e;
}

.player-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  border: 2px solid white;
  background: linear-gradient(135deg, #1a1a2e, #16213e);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  font-size: 16px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.4);
}

.player-label {
  font-size: 10px;
  color: white;
  text-shadow: 0 1px 3px rgba(0, 0, 0, 0.8);
  white-space: nowrap;
  max-width: 60px;
  overflow: hidden;
  text-overflow: ellipsis;
}

.empty-slot {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.slot-number {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  border: 2px dashed rgba(255, 255, 255, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 10px;
  color: rgba(255, 255, 255, 0.7);
  background: rgba(0, 0, 0, 0.2);
  transition: all 0.3s;

  &:hover {
    border-color: white;
    background: rgba(0, 0, 0, 0.4);
  }
}
</style>
