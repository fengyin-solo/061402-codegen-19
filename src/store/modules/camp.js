import { defineStore } from 'pinia';

export const useCampStore = defineStore('camp', {
  state: () => ({
    morale: 70,
    discipline: 60,
    trust: 65,
    
    members: [
      { id: 1, name: '张伟', role: 'gather', skill: 60, health: 100, status: 'idle' },
      { id: 2, name: '李娜', role: 'hunt', skill: 55, health: 100, status: 'idle' },
      { id: 3, name: '王强', role: 'build', skill: 50, health: 100, status: 'idle' },
      { id: 4, name: '刘芳', role: 'water', skill: 65, health: 100, status: 'idle' }
    ],
    
    roleTypes: [
      { key: 'gather', name: '采集食物', icon: '🍓', baseOutput: 15 },
      { key: 'hunt', name: '狩猎', icon: '🏹', baseOutput: 20 },
      { key: 'water', name: '收集淡水', icon: '💧', baseOutput: 25 },
      { key: 'wood', name: '砍伐木材', icon: '🪓', baseOutput: 12 },
      { key: 'stone', name: '挖掘石头', icon: '⛏️', baseOutput: 8 },
      { key: 'build', name: '建造维修', icon: '🔨', baseOutput: 0 },
      { key: 'scout', name: '侦察探索', icon: '🔭', baseOutput: 0 },
      { key: 'rest', name: '休息恢复', icon: '😴', baseOutput: 0 }
    ],
    
    activeEvent: null,
    
    eventHistory: [],
    
    governanceLogs: []
  }),
  
  getters: {
    governanceLevel(state) {
      const avg = (state.morale + state.discipline + state.trust) / 3;
      if (avg >= 80) return { level: '优秀', color: '#67c23a', effect: 1.3 };
      if (avg >= 60) return { level: '良好', color: '#409eff', effect: 1.1 };
      if (avg >= 40) return { level: '一般', color: '#e6a23c', effect: 1.0 };
      if (avg >= 20) return { level: '较差', color: '#f56c6c', effect: 0.8 };
      return { level: '危急', color: '#909399', effect: 0.5 };
    },
    
    membersByRole(state) {
      const result = {};
      state.roleTypes.forEach(role => {
        result[role.key] = state.members.filter(m => m.role === role.key);
      });
      return result;
    },
    
    availableMembers(state) {
      return state.members.filter(m => m.status === 'idle');
    }
  },
  
  actions: {
    addGovernanceLog(type, content) {
      const now = new Date();
      const time = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
      this.governanceLogs.unshift({ time, type, content });
      if (this.governanceLogs.length > 50) {
        this.governanceLogs.pop();
      }
    },
    
    changeMorale(amount, reason) {
      const oldValue = this.morale;
      this.morale = Math.max(0, Math.min(100, this.morale + amount));
      if (amount !== 0) {
        const changeText = amount > 0 ? `+${amount}` : `${amount}`;
        this.addGovernanceLog('morale', `士气 ${changeText} (${oldValue} → ${this.morale}) - ${reason}`);
      }
    },
    
    changeDiscipline(amount, reason) {
      const oldValue = this.discipline;
      this.discipline = Math.max(0, Math.min(100, this.discipline + amount));
      if (amount !== 0) {
        const changeText = amount > 0 ? `+${amount}` : `${amount}`;
        this.addGovernanceLog('discipline', `纪律 ${changeText} (${oldValue} → ${this.discipline}) - ${reason}`);
      }
    },
    
    changeTrust(amount, reason) {
      const oldValue = this.trust;
      this.trust = Math.max(0, Math.min(100, this.trust + amount));
      if (amount !== 0) {
        const changeText = amount > 0 ? `+${amount}` : `${amount}`;
        this.addGovernanceLog('trust', `信任 ${changeText} (${oldValue} → ${this.trust}) - ${reason}`);
      }
    },
    
    assignRole(memberId, role) {
      const member = this.members.find(m => m.id === memberId);
      if (member) {
        const oldRole = member.role;
        member.role = role;
        const oldRoleName = this.roleTypes.find(r => r.key === oldRole)?.name || '未知';
        const newRoleName = this.roleTypes.find(r => r.key === role)?.name || '未知';
        this.addGovernanceLog('member', `${member.name} 从 ${oldRoleName} 调整为 ${newRoleName}`);
        
        const moraleEffect = role === 'rest' ? 5 : -1;
        this.changeMorale(moraleEffect, role === 'rest' ? '安排休息' : '调整分工');
        this.changeDiscipline(1, '有序分工');
      }
    },
    
    calculateOutput(roleKey) {
      const role = this.roleTypes.find(r => r.key === roleKey);
      if (!role || role.baseOutput === 0) return 0;
      
      const workers = this.members.filter(m => m.role === roleKey);
      if (workers.length === 0) return 0;
      
      const moraleFactor = 0.5 + (this.morale / 100) * 0.8;
      const disciplineFactor = 0.6 + (this.discipline / 100) * 0.6;
      const trustFactor = 0.7 + (this.trust / 100) * 0.5;
      const governanceFactor = (moraleFactor + disciplineFactor + trustFactor) / 3;
      
      let totalOutput = 0;
      workers.forEach(worker => {
        const skillFactor = 0.5 + (worker.skill / 100) * 0.8;
        const healthFactor = 0.3 + (worker.health / 100) * 0.9;
        totalOutput += role.baseOutput * skillFactor * healthFactor;
      });
      
      return Math.floor(totalOutput * governanceFactor);
    },
    
    getResourceModifier() {
      const moraleFactor = 0.5 + (this.morale / 100) * 0.8;
      const disciplineFactor = 0.6 + (this.discipline / 100) * 0.6;
      const trustFactor = 0.7 + (this.trust / 100) * 0.5;
      return (moraleFactor + disciplineFactor + trustFactor) / 3;
    },
    
    triggerRandomEvent() {
      const events = [
        {
          id: 'storm',
          title: '暴风雨来袭',
          description: '一场暴风雨即将袭击营地，你需要决定如何应对。',
          icon: '⛈️',
          options: [
            {
              text: '加固营地（消耗木材）',
              requirement: { wood: 20 },
              effects: { morale: 5, discipline: 5, trust: 3, resources: { wood: -20 } },
              result: '大家齐心协力加固了营地，安全度过了暴风雨。'
            },
            {
              text: '转移到安全地带',
              requirement: null,
              effects: { morale: -5, discipline: -3, trust: -2, resources: { food: -10, water: -5 } },
              result: '虽然匆忙转移损失了一些物资，但大家都安全了。'
            },
            {
              text: '冒险留守抢救物资',
              requirement: null,
              effects: { morale: -10, discipline: 5, trust: -5, resources: {} },
              risky: true,
              riskChance: 0.4,
              riskEffects: { morale: -20, discipline: -10, trust: -15 },
              successResult: '冒险成功！大部分物资都被抢救出来了。',
              riskResult: '冒险失败！有成员受伤，士气和信任大幅下降。'
            }
          ]
        },
        {
          id: 'conflict',
          title: '成员间发生争执',
          description: '两名成员因为物资分配问题发生了激烈争执。',
          icon: '😤',
          options: [
            {
              text: '公平调解，按规则分配',
              requirement: null,
              effects: { morale: 3, discipline: 8, trust: 5, resources: {} },
              result: '你公正地调解了纠纷，大家都心服口服。'
            },
            {
              text: '偏向强者，快速平息',
              requirement: null,
              effects: { morale: -5, discipline: 3, trust: -10, resources: {} },
              result: '虽然事情很快平息了，但大家心里都有了芥蒂。'
            },
            {
              text: '分发额外物资安抚',
              requirement: { food: 15, water: 10 },
              effects: { morale: 10, discipline: -3, trust: 5, resources: { food: -15, water: -10 } },
              result: '额外的物资让大家都满意了，但纪律有些松散。'
            }
          ]
        },
        {
          id: 'discovery',
          title: '发现废弃物资',
          description: '侦察员报告在海岸边发现了一些废弃物资。',
          icon: '📦',
          options: [
            {
              text: '组织小队前往搜索',
              requirement: null,
              effects: { morale: 5, discipline: 3, trust: 5, resources: {} },
              bonusResources: { food: 30, water: 20, wood: 15, stone: 10 },
              result: '搜索队带回了丰厚的物资！'
            },
            {
              text: '谨慎行事，先侦察',
              requirement: null,
              effects: { morale: 2, discipline: 5, trust: 3, resources: {} },
              bonusResources: { food: 15, water: 10, wood: 8 },
              result: '谨慎侦察后确认安全，带回了一些物资。'
            },
            {
              text: '忽略，专注现有工作',
              requirement: null,
              effects: { morale: -3, discipline: 2, trust: -5, resources: {} },
              result: '你选择了保守策略，成员们有些失望。'
            }
          ]
        },
        {
          id: 'illness',
          title: '成员生病',
          description: '一名成员出现了发热和虚弱症状。',
          icon: '🤒',
          options: [
            {
              text: '精心照料，让他休息',
              requirement: { food: 20, water: 15 },
              effects: { morale: 10, discipline: 2, trust: 10, resources: { food: -20, water: -15 } },
              result: '在大家的悉心照料下，病人很快康复了。'
            },
            {
              text: '简单处理，继续工作',
              requirement: null,
              effects: { morale: -8, discipline: 5, trust: -10, resources: {} },
              result: '病人勉强坚持工作，但大家心里都不好受。'
            },
            {
              text: '隔离观察，避免传染',
              requirement: null,
              effects: { morale: -3, discipline: 8, trust: -3, resources: { food: -5 } },
              result: '虽然有些不近人情，但有效防止了疾病传播。'
            }
          ]
        },
        {
          id: 'celebration',
          title: '难得的好天气',
          description: '今天阳光明媚，风平浪静，是个放松的好日子。',
          icon: '☀️',
          options: [
            {
              text: '放假一天，举办庆祝活动',
              requirement: { food: 25 },
              effects: { morale: 15, discipline: -5, trust: 10, resources: { food: -25 } },
              result: '大家度过了愉快的一天，士气高涨！'
            },
            {
              text: '半天休息，半天工作',
              requirement: null,
              effects: { morale: 8, discipline: 3, trust: 5, resources: {} },
              result: '劳逸结合，大家都觉得很合理。'
            },
            {
              text: '抓紧时间，继续工作',
              requirement: null,
              effects: { morale: -5, discipline: 8, trust: -3, resources: {} },
              result: '虽然有些抱怨，但工作效率确实很高。'
            }
          ]
        }
      ];
      
      const event = events[Math.floor(Math.random() * events.length)];
      this.activeEvent = event;
      this.addGovernanceLog('event', `突发事件：${event.icon} ${event.title}`);
      return event;
    },
    
    resolveEvent(optionIndex) {
      if (!this.activeEvent) return null;
      
      const option = this.activeEvent.options[optionIndex];
      
      if (option.requirement) {
        for (const [resource, amount] of Object.entries(option.requirement)) {
          if (this.getResourceAmount && this.getResourceAmount(resource) < amount) {
            return { success: false, message: '资源不足，无法选择此选项' };
          }
        }
      }
      
      let effects = { ...option.effects };
      let resultMessage = option.result;
      
      if (option.risky) {
        if (Math.random() < option.riskChance) {
          effects = {
            ...effects,
            ...option.riskEffects,
            morale: (effects.morale || 0) + (option.riskEffects.morale || 0),
            discipline: (effects.discipline || 0) + (option.riskEffects.discipline || 0),
            trust: (effects.trust || 0) + (option.riskEffects.trust || 0)
          };
          resultMessage = option.riskResult;
        } else {
          resultMessage = option.successResult || option.result;
        }
      }
      
      if (effects.morale) this.changeMorale(effects.morale, this.activeEvent.title);
      if (effects.discipline) this.changeDiscipline(effects.discipline, this.activeEvent.title);
      if (effects.trust) this.changeTrust(effects.trust, this.activeEvent.title);
      
      const eventRecord = {
        event: this.activeEvent,
        option: option,
        effects: effects,
        bonusResources: option.bonusResources || null,
        result: resultMessage,
        time: new Date().toLocaleTimeString()
      };
      
      this.eventHistory.unshift(eventRecord);
      if (this.eventHistory.length > 20) {
        this.eventHistory.pop();
      }
      
      this.addGovernanceLog('event', `事件结果：${resultMessage}`);
      
      this.activeEvent = null;
      
      return {
        success: true,
        message: resultMessage,
        resourceChanges: effects.resources || {},
        bonusResources: option.bonusResources || null
      };
    },
    
    setResourceChecker(checkerFn) {
      this.getResourceAmount = checkerFn;
    },
    
    dailyUpdate() {
      if (this.morale > 80) {
        this.changeTrust(2, '高昂士气带动信任');
      } else if (this.morale < 30) {
        this.changeTrust(-2, '低落士气影响信任');
        this.changeDiscipline(-1, '士气低落影响纪律');
      }
      
      if (this.discipline > 80) {
        this.changeMorale(-1, '纪律过于严格');
      } else if (this.discipline < 30) {
        this.changeMorale(-3, '纪律涣散导致混乱');
        this.changeTrust(-2, '缺乏秩序动摇信任');
      }
      
      if (this.trust > 80) {
        this.changeMorale(2, '高度信任提升士气');
      } else if (this.trust < 30) {
        this.changeMorale(-2, '信任缺失打击士气');
      }
      
      this.addGovernanceLog('system', '营地治理状态每日更新');
    }
  }
});
