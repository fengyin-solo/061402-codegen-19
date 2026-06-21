<template>
  <div class="island-container">
    <div class="island-header">
      <h1>🏝️ 海岛生存</h1>
      <p>在荒岛上建立你的生存基地 · 营地治理等级: 
        <el-tag :color="campStore.governanceLevel.color" effect="dark" size="large">
          {{ campStore.governanceLevel.level }}
        </el-tag>
      </p>
    </div>

    <div class="island-main">
      <div class="camp-governance-panel">
        <h3>🏕️ 营地治理</h3>
        <div class="governance-stats">
          <div class="governance-card">
            <div class="governance-icon">😊</div>
            <div class="governance-content">
              <div class="governance-label">士气</div>
              <el-progress 
                :percentage="campStore.morale" 
                :color="getProgressColor(campStore.morale)"
                :stroke-width="12"
              />
              <div class="governance-value">{{ campStore.morale }}/100</div>
            </div>
          </div>
          <div class="governance-card">
            <div class="governance-icon">📋</div>
            <div class="governance-content">
              <div class="governance-label">纪律</div>
              <el-progress 
                :percentage="campStore.discipline" 
                :color="getProgressColor(campStore.discipline)"
                :stroke-width="12"
              />
              <div class="governance-value">{{ campStore.discipline }}/100</div>
            </div>
          </div>
          <div class="governance-card">
            <div class="governance-icon">🤝</div>
            <div class="governance-content">
              <div class="governance-label">信任</div>
              <el-progress 
                :percentage="campStore.trust" 
                :color="getProgressColor(campStore.trust)"
                :stroke-width="12"
              />
              <div class="governance-value">{{ campStore.trust }}/100</div>
            </div>
          </div>
        </div>
        <div class="governance-effect">
          <el-alert 
            :title="'当前治理效率: ' + (campStore.governanceLevel.effect * 100).toFixed(0) + '% · 资源产出受士气、纪律、信任共同影响'"
            type="info" 
            :closable="false"
            show-icon
          />
        </div>
      </div>

      <div class="stats-panel">
        <div class="stat-card">
          <div class="stat-icon">🍖</div>
          <div class="stat-content">
            <div class="stat-number">{{ resources.food }}</div>
            <div class="stat-label">食物</div>
            <div class="stat-modifier" v-if="resourceModifier !== 1">
              {{ resourceModifier > 1 ? '+' : '' }}{{ ((resourceModifier - 1) * 100).toFixed(0) }}%
            </div>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon">💧</div>
          <div class="stat-content">
            <div class="stat-number">{{ resources.water }}</div>
            <div class="stat-label">淡水</div>
            <div class="stat-modifier" v-if="resourceModifier !== 1">
              {{ resourceModifier > 1 ? '+' : '' }}{{ ((resourceModifier - 1) * 100).toFixed(0) }}%
            </div>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon">🪵</div>
          <div class="stat-content">
            <div class="stat-number">{{ resources.wood }}</div>
            <div class="stat-label">木材</div>
            <div class="stat-modifier" v-if="resourceModifier !== 1">
              {{ resourceModifier > 1 ? '+' : '' }}{{ ((resourceModifier - 1) * 100).toFixed(0) }}%
            </div>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon">⛏️</div>
          <div class="stat-content">
            <div class="stat-number">{{ resources.stone }}</div>
            <div class="stat-label">石头</div>
            <div class="stat-modifier" v-if="resourceModifier !== 1">
              {{ resourceModifier > 1 ? '+' : '' }}{{ ((resourceModifier - 1) * 100).toFixed(0) }}%
            </div>
          </div>
        </div>
      </div>

      <div class="member-panel">
        <div class="panel-header">
          <h3>👥 成员分工</h3>
          <el-button type="primary" size="small" @click="showAssignDialog = true">
            调整分工
          </el-button>
        </div>
        <div class="member-list">
          <div v-for="member in campStore.members" :key="member.id" class="member-card">
            <div class="member-avatar">{{ member.name.charAt(0) }}</div>
            <div class="member-info">
              <div class="member-name">{{ member.name }}</div>
              <div class="member-role">
                <span class="role-icon">{{ getRoleIcon(member.role) }}</span>
                {{ getRoleName(member.role) }}
              </div>
              <div class="member-stats">
                <span class="member-stat">技能 {{ member.skill }}</span>
                <span class="member-stat">健康 {{ member.health }}</span>
              </div>
            </div>
            <div class="member-output" v-if="getMemberOutput(member) > 0">
              <span class="output-label">产出</span>
              <span class="output-value">+{{ getMemberOutput(member) }}</span>
            </div>
          </div>
        </div>
        <div class="role-summary">
          <div class="summary-title">预计每日产出（基于当前分工）</div>
          <div class="summary-list">
            <div class="summary-item">
              <span>🍖 食物</span>
              <span class="positive">+{{ estimatedOutput.food }}</span>
            </div>
            <div class="summary-item">
              <span>💧 淡水</span>
              <span class="positive">+{{ estimatedOutput.water }}</span>
            </div>
            <div class="summary-item">
              <span>🪵 木材</span>
              <span class="positive">+{{ estimatedOutput.wood }}</span>
            </div>
            <div class="summary-item">
              <span>⛏️ 石头</span>
              <span class="positive">+{{ estimatedOutput.stone }}</span>
            </div>
          </div>
        </div>
      </div>

      <div class="actions-panel">
        <h3>📋 可执行操作</h3>

        <div class="action-grid">
          <div class="action-card" @click="gatherFood">
            <div class="action-icon">🍓</div>
            <div class="action-title">采集食物</div>
            <div class="action-desc">在岛上寻找可食用的果实和动物</div>
            <div class="action-time">产出: +{{ getModifiedOutput('food', 20) }}</div>
          </div>

          <div class="action-card" @click="collectWater">
            <div class="action-icon">💧</div>
            <div class="action-title">收集淡水</div>
            <div class="action-desc">收集雨水或净化海水</div>
            <div class="action-time">产出: +{{ getModifiedOutput('water', 30) }}</div>
          </div>

          <div class="action-card" @click="chopWood">
            <div class="action-icon">🪓</div>
            <div class="action-title">砍伐木材</div>
            <div class="action-desc">砍伐树木获取木材资源</div>
            <div class="action-time">产出: +{{ getModifiedOutput('wood', 15) }}</div>
          </div>

          <div class="action-card" @click="mineStone">
            <div class="action-icon">⛏️</div>
            <div class="action-title">挖掘石头</div>
            <div class="action-desc">在岛上挖掘石头资源</div>
            <div class="action-time">产出: +{{ getModifiedOutput('stone', 10) }}</div>
          </div>

          <div class="action-card" @click="buildShelter">
            <div class="action-icon">🏠</div>
            <div class="action-title">建造庇护所</div>
            <div class="action-desc">建造一个安全的住所</div>
            <div class="action-cost">需要: 50木材, 30石头</div>
          </div>

          <div class="action-card" @click="craftTools">
            <div class="action-icon">🔨</div>
            <div class="action-title">制作工具</div>
            <div class="action-desc">制作更高效的生存工具</div>
            <div class="action-cost">需要: 20木材, 10石头</div>
          </div>

          <div class="action-card highlight" @click="boostMorale">
            <div class="action-icon">🎉</div>
            <div class="action-title">组织集会</div>
            <div class="action-desc">鼓舞士气，提升凝聚力</div>
            <div class="action-cost">需要: 10食物, 5水</div>
          </div>

          <div class="action-card highlight" @click="enforceDiscipline">
            <div class="action-icon">📢</div>
            <div class="action-title">强化纪律</div>
            <div class="action-desc">重申规则，整顿秩序</div>
            <div class="action-time">纪律 +5 · 士气 -3</div>
          </div>
        </div>
      </div>

      <div class="map-panel">
        <h3>🗺️ 海岛地图</h3>
        <div class="map-container">
          <div class="map-grid">
            <div v-for="(cell, index) in mapGrid" :key="index" 
                 :class="'map-cell ' + cell.type + (cell.explored ? ' explored' : '')"
                 @click="exploreCell(index)">
              {{ cell.icon }}
            </div>
          </div>
          <div class="map-legend">
            <div class="legend-item">
              <span class="legend-icon">🌳</span>
              <span>森林</span>
            </div>
            <div class="legend-item">
              <span class="legend-icon">🏔️</span>
              <span>山地</span>
            </div>
            <div class="legend-item">
              <span class="legend-icon">🌊</span>
              <span>海洋</span>
            </div>
            <div class="legend-item">
              <span class="legend-icon">🏠</span>
              <span>营地</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="logs-section">
      <div class="message-log">
        <h3>📜 生存日志</h3>
        <div class="log-list">
          <div v-for="(msg, index) in messageLog" :key="index" class="log-item">
            <span class="log-time">{{ msg.time }}</span>
            <span class="log-content">{{ msg.content }}</span>
          </div>
        </div>
      </div>

      <div class="governance-log">
        <h3>📊 治理动态</h3>
        <div class="log-list">
          <div v-for="(log, index) in campStore.governanceLogs.slice(0, 15)" :key="index" 
               class="log-item" :class="'log-type-' + log.type">
            <span class="log-time">{{ log.time }}</span>
            <span class="log-content">{{ log.content }}</span>
          </div>
          <div v-if="campStore.governanceLogs.length === 0" class="log-empty">
            暂无治理动态
          </div>
        </div>
      </div>
    </div>

    <el-dialog 
      v-model="showAssignDialog" 
      title="调整成员分工"
      width="500px"
    >
      <div class="assign-dialog-content">
        <el-form label-position="top">
          <el-form-item 
            v-for="member in campStore.members" 
            :key="member.id"
            :label="member.name + ' (技能: ' + member.skill + ', 健康: ' + member.health + ')'"
          >
            <el-select v-model="assignRoles[member.id]" style="width: 100%">
              <el-option 
                v-for="role in campStore.roleTypes" 
                :key="role.key" 
                :label="role.icon + ' ' + role.name" 
                :value="role.key"
              />
            </el-select>
          </el-form-item>
        </el-form>
      </div>
      <template #footer>
        <el-button @click="showAssignDialog = false">取消</el-button>
        <el-button type="primary" @click="saveAssignments">保存分工</el-button>
      </template>
    </el-dialog>

    <el-dialog 
      v-model="showEventDialog" 
      :title="campStore.activeEvent?.icon + ' ' + campStore.activeEvent?.title"
      width="550px"
      :close-on-click-modal="false"
      :close-on-press-escape="false"
    >
      <div class="event-dialog-content" v-if="campStore.activeEvent">
        <div class="event-description">
          {{ campStore.activeEvent.description }}
        </div>
        <div class="event-options">
          <div 
            v-for="(option, index) in campStore.activeEvent.options" 
            :key="index"
            class="event-option"
            :class="{ disabled: !canChooseOption(option) }"
            @click="chooseEventOption(index)"
          >
            <div class="option-text">{{ option.text }}</div>
            <div class="option-requirement" v-if="option.requirement">
              需要: {{ formatRequirements(option.requirement) }}
            </div>
            <div class="option-effects" v-if="option.risky">
              <el-tag type="warning" size="small">风险选项</el-tag>
            </div>
          </div>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, watch } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { useCampStore } from '../store';

const campStore = useCampStore();

const resources = ref({
  food: 100,
  water: 100,
  wood: 100,
  stone: 100
});

const messageLog = ref([
  { time: '00:00', content: '你来到了一个荒岛，开始你的生存之旅吧！' }
]);

const mapGrid = ref([
  { type: 'forest', icon: '🌳', explored: true },
  { type: 'forest', icon: '🌳', explored: true },
  { type: 'mountain', icon: '🏔️', explored: false },
  { type: 'ocean', icon: '🌊', explored: false },
  { type: 'camp', icon: '🏠', explored: true },
  { type: 'forest', icon: '🌳', explored: false },
  { type: 'ocean', icon: '🌊', explored: false },
  { type: 'mountain', icon: '🏔️', explored: false },
  { type: 'forest', icon: '🌳', explored: false }
]);

const showAssignDialog = ref(false);
const assignRoles = reactive({});
const showEventDialog = ref(false);

const resourceModifier = computed(() => campStore.getResourceModifier());

const estimatedOutput = computed(() => ({
  food: campStore.calculateOutput('gather') + campStore.calculateOutput('hunt'),
  water: campStore.calculateOutput('water'),
  wood: campStore.calculateOutput('wood'),
  stone: campStore.calculateOutput('stone')
}));

const addMessage = (content) => {
  const now = new Date();
  const time = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
  messageLog.value.push({ time, content });
  if (messageLog.value.length > 30) {
    messageLog.value.shift();
  }
};

const getProgressColor = (value) => {
  if (value >= 70) return '#67c23a';
  if (value >= 40) return '#e6a23c';
  return '#f56c6c';
};

const getRoleIcon = (roleKey) => {
  const role = campStore.roleTypes.find(r => r.key === roleKey);
  return role ? role.icon : '❓';
};

const getRoleName = (roleKey) => {
  const role = campStore.roleTypes.find(r => r.key === roleKey);
  return role ? role.name : '未知';
};

const getMemberOutput = (member) => {
  return campStore.calculateOutput(member.role);
};

const getModifiedOutput = (type, base) => {
  return Math.floor(base * resourceModifier.value);
};

const performAction = (name, cost, gain, time, effectCallback) => {
  for (const [resource, amount] of Object.entries(cost)) {
    if (resources.value[resource] < amount) {
      ElMessage.error(`资源不足，无法${name}`);
      return false;
    }
  }

  for (const [resource, amount] of Object.entries(cost)) {
    resources.value[resource] -= amount;
  }

  addMessage(`开始${name}...`);

  setTimeout(() => {
    for (const [resource, amount] of Object.entries(gain)) {
      const modifiedAmount = Math.floor(amount * resourceModifier.value);
      resources.value[resource] += modifiedAmount;
    }
    if (effectCallback) effectCallback();
    const gainText = Object.entries(gain)
      .map(([k, v]) => `+${Math.floor(v * resourceModifier.value)}${getResourceName(k)}`)
      .join('、');
    addMessage(`${name}完成！获得了${gainText}`);
    ElMessage.success(`${name}完成！`);
  }, time);

  return true;
};

const getResourceName = (key) => {
  const names = { food: '食物', water: '淡水', wood: '木材', stone: '石头' };
  return names[key] || key;
};

const gatherFood = () => {
  performAction('采集食物', {}, { food: 20 }, 30000);
};

const collectWater = () => {
  performAction('收集淡水', {}, { water: 30 }, 60000);
};

const chopWood = () => {
  performAction('砍伐木材', {}, { wood: 15 }, 120000);
};

const mineStone = () => {
  performAction('挖掘石头', {}, { stone: 10 }, 180000);
};

const buildShelter = () => {
  if (performAction('建造庇护所', { wood: 50, stone: 30 }, {}, 300000)) {
    addMessage('庇护所建造完成！你现在有了一个安全的住所。');
    campStore.changeMorale(5, '建造庇护所');
    campStore.changeTrust(3, '建造庇护所');
  }
};

const craftTools = () => {
  if (performAction('制作工具', { wood: 20, stone: 10 }, {}, 120000)) {
    addMessage('工具制作完成！你的工作效率提高了。');
    campStore.changeDiscipline(3, '制作工具');
    campStore.changeTrust(2, '制作工具');
  }
};

const boostMorale = () => {
  if (resources.value.food < 10 || resources.value.water < 5) {
    ElMessage.error('资源不足，无法组织集会');
    return;
  }
  resources.value.food -= 10;
  resources.value.water -= 5;
  campStore.changeMorale(8, '组织集会');
  campStore.changeTrust(5, '组织集会');
  campStore.changeDiscipline(-2, '组织集会');
  addMessage('组织了一场欢乐的集会，士气大振！');
  ElMessage.success('集会成功举办！');
};

const enforceDiscipline = () => {
  campStore.changeDiscipline(5, '强化纪律');
  campStore.changeMorale(-3, '强化纪律');
  addMessage('重申了营地规则，纪律得到加强。');
  ElMessage.info('纪律已强化');
};

const exploreCell = (index) => {
  const cell = mapGrid.value[index];
  if (cell.explored) {
    ElMessage.info('这个区域已经探索过了');
    return;
  }

  ElMessageBox.confirm(
    `确定要探索这个区域吗？可能会遇到危险或发现资源。`,
    '探索未知区域',
    {
      confirmButtonText: '开始探索',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(() => {
    addMessage(`开始探索${cell.icon}区域...`);

    setTimeout(() => {
      cell.explored = true;

      const trustBonus = campStore.trust > 60 ? 1.2 : 1;
      const random = Math.random();
      
      if (random < 0.3 * trustBonus) {
        const foodGain = Math.floor((Math.random() * 20 + 10) * resourceModifier.value);
        resources.value.food += foodGain;
        addMessage(`探索发现了食物！获得${foodGain}食物`);
        ElMessage.success(`探索发现了食物！获得${foodGain}食物`);
        campStore.changeMorale(3, '探索成功');
      } else if (random < 0.6 * trustBonus) {
        const woodGain = Math.floor((Math.random() * 15 + 5) * resourceModifier.value);
        resources.value.wood += woodGain;
        addMessage(`探索发现了木材！获得${woodGain}木材`);
        ElMessage.success(`探索发现了木材！获得${woodGain}木材`);
        campStore.changeMorale(2, '探索成功');
      } else if (random < 0.8) {
        const stoneGain = Math.floor((Math.random() * 10 + 5) * resourceModifier.value);
        resources.value.stone += stoneGain;
        addMessage(`探索发现了石头！获得${stoneGain}石头`);
        ElMessage.success(`探索发现了石头！获得${stoneGain}石头`);
        campStore.changeMorale(2, '探索成功');
      } else {
        const moralePenalty = campStore.trust > 50 ? 5 : 10;
        resources.value.food -= 10;
        resources.value.water -= 10;
        campStore.changeMorale(-moralePenalty, '探索遇险');
        addMessage(`探索遇到了危险！损失了10食物和10水`);
        ElMessage.warning(`探索遇到了危险！损失了10食物和10水`);
      }
    }, 5000);
  }).catch(() => {
    addMessage('取消了探索');
  });
};

watch(showAssignDialog, (val) => {
  if (val) {
    campStore.members.forEach(member => {
      assignRoles[member.id] = member.role;
    });
  }
});

const saveAssignments = () => {
  campStore.members.forEach(member => {
    if (assignRoles[member.id] && assignRoles[member.id] !== member.role) {
      campStore.assignRole(member.id, assignRoles[member.id]);
    }
  });
  showAssignDialog.value = false;
  ElMessage.success('分工已调整');
  addMessage('调整了成员分工');
};

const canChooseOption = (option) => {
  if (!option.requirement) return true;
  for (const [resource, amount] of Object.entries(option.requirement)) {
    if (resources.value[resource] < amount) return false;
  }
  return true;
};

const formatRequirements = (req) => {
  return Object.entries(req)
    .map(([k, v]) => `${v}${getResourceName(k)}`)
    .join(', ');
};

const chooseEventOption = (index) => {
  const result = campStore.resolveEvent(index);
  if (!result) return;

  if (!result.success) {
    ElMessage.error(result.message);
    return;
  }

  if (result.resourceChanges) {
    for (const [resource, amount] of Object.entries(result.resourceChanges)) {
      resources.value[resource] += amount;
    }
  }

  if (result.bonusResources) {
    for (const [resource, amount] of Object.entries(result.bonusResources)) {
      const modifiedAmount = Math.floor(amount * resourceModifier.value);
      resources.value[resource] += modifiedAmount;
    }
  }

  showEventDialog.value = false;
  addMessage(result.message);
  ElMessage.success(result.message);
};

watch(() => campStore.activeEvent, (val) => {
  if (val) {
    showEventDialog.value = true;
  }
});

campStore.setResourceChecker((resource) => resources.value[resource] || 0);

onMounted(() => {
  addMessage('欢迎来到海岛生存游戏！营地治理系统已启动。');
  campStore.addGovernanceLog('system', '营地治理系统初始化完成');

  setInterval(() => {
    const foodOutput = estimatedOutput.value.food;
    const waterOutput = estimatedOutput.value.water;
    const woodOutput = estimatedOutput.value.wood;
    const stoneOutput = estimatedOutput.value.stone;

    resources.value.food += foodOutput;
    resources.value.water += waterOutput;
    resources.value.wood += woodOutput;
    resources.value.stone += stoneOutput;

    resources.value.food -= 5;
    resources.value.water -= 5;

    if (foodOutput > 0 || waterOutput > 0 || woodOutput > 0 || stoneOutput > 0) {
      const outputs = [];
      if (foodOutput > 0) outputs.push(`+${foodOutput}食物`);
      if (waterOutput > 0) outputs.push(`+${waterOutput}淡水`);
      if (woodOutput > 0) outputs.push(`+${woodOutput}木材`);
      if (stoneOutput > 0) outputs.push(`+${stoneOutput}石头`);
      addMessage(`成员工作产出: ${outputs.join('、')}（消耗5食物、5淡水）`);
    }

    campStore.dailyUpdate();

    if (Math.random() < 0.25 && !campStore.activeEvent) {
      campStore.triggerRandomEvent();
    }

    if (resources.value.food <= 0 || resources.value.water <= 0) {
      ElMessageBox.alert(
        '你的食物或水耗尽了，游戏结束！',
        '游戏结束',
        {
          confirmButtonText: '重新开始',
          type: 'error'
        }
      ).then(() => {
        resources.value.food = 100;
        resources.value.water = 100;
        resources.value.wood = 100;
        resources.value.stone = 100;
        addMessage('重新开始游戏！');
      });
    }
  }, 60000);

  setTimeout(() => {
    if (!campStore.activeEvent) {
      campStore.triggerRandomEvent();
    }
  }, 30000);
});
</script>

<style scoped>
.island-container {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 20px;
}

.island-header {
  text-align: center;
  color: white;
  margin-bottom: 30px;
}

.island-header h1 {
  font-size: 48px;
  margin: 0 0 10px 0;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3);
}

.island-header p {
  font-size: 18px;
  margin: 0;
  opacity: 0.9;
}

.island-main {
  max-width: 1200px;
  margin: 0 auto;
}

.camp-governance-panel {
  background: white;
  border-radius: 12px;
  padding: 30px;
  margin-bottom: 30px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.camp-governance-panel h3 {
  margin: 0 0 20px 0;
  font-size: 24px;
  color: #333;
}

.governance-stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
  margin-bottom: 20px;
}

.governance-card {
  display: flex;
  align-items: center;
  padding: 20px;
  background: #f8f9fa;
  border-radius: 8px;
}

.governance-icon {
  font-size: 48px;
  margin-right: 20px;
}

.governance-content {
  flex: 1;
}

.governance-label {
  font-size: 16px;
  font-weight: bold;
  color: #333;
  margin-bottom: 8px;
}

.governance-value {
  font-size: 14px;
  color: #666;
  margin-top: 4px;
  text-align: right;
}

.governance-effect {
  margin-top: 10px;
}

.stats-panel {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
  margin-bottom: 30px;
}

.stat-card {
  background: white;
  border-radius: 12px;
  padding: 20px;
  display: flex;
  align-items: center;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.stat-icon {
  font-size: 48px;
  margin-right: 20px;
}

.stat-content {
  flex: 1;
}

.stat-number {
  font-size: 32px;
  font-weight: bold;
  color: #333;
  margin-bottom: 4px;
}

.stat-label {
  font-size: 14px;
  color: #666;
}

.stat-modifier {
  font-size: 12px;
  font-weight: bold;
  margin-top: 4px;
  color: #67c23a;
}

.stat-modifier.negative {
  color: #f56c6c;
}

.member-panel {
  background: white;
  border-radius: 12px;
  padding: 30px;
  margin-bottom: 30px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.panel-header h3 {
  margin: 0;
  font-size: 24px;
  color: #333;
}

.member-list {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 15px;
  margin-bottom: 20px;
}

.member-card {
  display: flex;
  align-items: center;
  padding: 15px;
  background: #f8f9fa;
  border-radius: 8px;
  border: 2px solid transparent;
  transition: all 0.3s ease;
}

.member-card:hover {
  border-color: #667eea;
  transform: translateY(-2px);
}

.member-avatar {
  width: 50px;
  height: 50px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 24px;
  font-weight: bold;
  margin-right: 15px;
}

.member-info {
  flex: 1;
}

.member-name {
  font-size: 16px;
  font-weight: bold;
  color: #333;
  margin-bottom: 4px;
}

.member-role {
  font-size: 14px;
  color: #666;
  margin-bottom: 4px;
}

.role-icon {
  margin-right: 4px;
}

.member-stats {
  display: flex;
  gap: 12px;
}

.member-stat {
  font-size: 12px;
  color: #999;
}

.member-output {
  text-align: right;
}

.output-label {
  font-size: 12px;
  color: #999;
  display: block;
}

.output-value {
  font-size: 18px;
  font-weight: bold;
  color: #67c23a;
}

.role-summary {
  background: #e8f4fa;
  padding: 15px;
  border-radius: 8px;
}

.summary-title {
  font-size: 14px;
  font-weight: bold;
  color: #333;
  margin-bottom: 10px;
}

.summary-list {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
  gap: 10px;
}

.summary-item {
  display: flex;
  justify-content: space-between;
  font-size: 14px;
  color: #666;
}

.summary-item .positive {
  color: #67c23a;
  font-weight: bold;
}

.actions-panel {
  background: white;
  border-radius: 12px;
  padding: 30px;
  margin-bottom: 30px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.actions-panel h3 {
  margin: 0 0 20px 0;
  font-size: 24px;
  color: #333;
}

.action-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 20px;
}

.action-card {
  background: #f8f9fa;
  border-radius: 8px;
  padding: 20px;
  cursor: pointer;
  transition: all 0.3s ease;
  border: 2px solid transparent;
}

.action-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.1);
  border-color: #667eea;
}

.action-card.highlight {
  background: linear-gradient(135deg, #fff9e6 0%, #fff3cc 100%);
}

.action-icon {
  font-size: 48px;
  margin-bottom: 12px;
}

.action-title {
  font-size: 18px;
  font-weight: bold;
  color: #333;
  margin-bottom: 8px;
}

.action-desc {
  font-size: 14px;
  color: #666;
  margin-bottom: 8px;
}

.action-time,
.action-cost {
  font-size: 12px;
  color: #999;
}

.map-panel {
  background: white;
  border-radius: 12px;
  padding: 30px;
  margin-bottom: 30px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.map-panel h3 {
  margin: 0 0 20px 0;
  font-size: 24px;
  color: #333;
}

.map-container {
  text-align: center;
}

.map-grid {
  display: grid;
  grid-template-columns: repeat(3, 100px);
  gap: 10px;
  justify-content: center;
  margin-bottom: 30px;
}

.map-cell {
  width: 100px;
  height: 100px;
  background: #f0f0f0;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 40px;
  cursor: pointer;
  transition: all 0.3s ease;
  border: 2px solid #ddd;
}

.map-cell:hover {
  transform: scale(1.05);
  border-color: #667eea;
}

.map-cell.explored {
  background: #e8f4fa;
  border-color: #409eff;
}

.map-legend {
  display: flex;
  justify-content: center;
  gap: 30px;
  flex-wrap: wrap;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
}

.legend-icon {
  font-size: 24px;
}

.logs-section {
  max-width: 1200px;
  margin: 0 auto;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
}

.message-log,
.governance-log {
  background: white;
  border-radius: 12px;
  padding: 30px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.message-log h3,
.governance-log h3 {
  margin: 0 0 20px 0;
  font-size: 24px;
  color: #333;
}

.log-list {
  max-height: 300px;
  overflow-y: auto;
  border: 1px solid #eee;
  border-radius: 8px;
  padding: 10px;
}

.log-item {
  display: flex;
  margin-bottom: 8px;
  padding: 8px;
  background: #f8f9fa;
  border-radius: 4px;
}

.log-item.log-type-morale {
  background: #fef0f0;
  border-left: 3px solid #f56c6c;
}

.log-item.log-type-discipline {
  background: #fdf6ec;
  border-left: 3px solid #e6a23c;
}

.log-item.log-type-trust {
  background: #ecf5ff;
  border-left: 3px solid #409eff;
}

.log-item.log-type-event {
  background: #f0f9eb;
  border-left: 3px solid #67c23a;
}

.log-item.log-type-member {
  background: #f4f4f5;
  border-left: 3px solid #909399;
}

.log-time {
  font-weight: bold;
  color: #409eff;
  margin-right: 12px;
  min-width: 60px;
}

.log-content {
  flex: 1;
  color: #666;
}

.log-empty {
  text-align: center;
  color: #999;
  padding: 20px;
}

.assign-dialog-content {
  padding: 10px 0;
}

.event-dialog-content {
  padding: 10px 0;
}

.event-description {
  padding: 15px;
  background: #f8f9fa;
  border-radius: 8px;
  margin-bottom: 20px;
  font-size: 15px;
  line-height: 1.6;
  color: #333;
}

.event-options {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.event-option {
  padding: 15px;
  background: #f8f9fa;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
  border: 2px solid transparent;
}

.event-option:hover:not(.disabled) {
  background: #e8f4fa;
  border-color: #409eff;
  transform: translateX(5px);
}

.event-option.disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.option-text {
  font-size: 15px;
  font-weight: 500;
  color: #333;
  margin-bottom: 5px;
}

.option-requirement {
  font-size: 12px;
  color: #e6a23c;
}

.option-effects {
  margin-top: 5px;
}

@media (max-width: 900px) {
  .logs-section {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 768px) {
  .island-header h1 {
    font-size: 32px;
  }

  .stats-panel {
    grid-template-columns: repeat(2, 1fr);
  }

  .action-grid {
    grid-template-columns: 1fr;
  }

  .governance-stats {
    grid-template-columns: 1fr;
  }

  .member-list {
    grid-template-columns: 1fr;
  }
}
</style>
