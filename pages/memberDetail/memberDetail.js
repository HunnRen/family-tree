Page({
  data: {
    member: {},
    genders: ['男','女'],

    fathers: [], fathersNames: [],
    mothers: [], mothersNames: [],
    sons: [], sonsNames: [],
    daughters: [], daughtersNames: [],
    possibleSpouses: [], possibleSpousesNames: [],

    displayFatherName: '',
    displayMotherName: '',
    displaySonsNames: [],
    displayDaughtersNames: [],
    displaySpouseName: '',

    editField: '' // 当前正在修改的字段
  },

  onLoad(options) {
    const memberId = Number(options.id);
    const members = wx.getStorageSync('members') || [];
    const member = members.find(m => m.id === memberId);
    if (!member) return;
    this.setData({ member });
    this.refreshLists();
  },

  // 刷新显示字段和选择器列表
  refreshLists() {
    const members = wx.getStorageSync('members') || [];
    const member = this.data.member;

    // 父母列表
    const fathers = members.filter(m => m.gender=='男' && m.id!=member.id);
    const mothers = members.filter(m => m.gender=='女' && m.id!=member.id);

    // 子女列表：所有同性别成员，排除自己
    const sons = members.filter(m => m.gender=='男' && m.id!=member.id);
    const daughters = members.filter(m => m.gender=='女' && m.id!=member.id);

    // 配偶列表
    const possibleSpouses = members.filter(m => m.gender!=member.gender && m.id!=member.id);

    this.setData({
      fathers, fathersNames: fathers.map(m=>m.name),
      mothers, mothersNames: mothers.map(m=>m.name),
      sons, sonsNames: sons.map(m=>m.name),
      daughters, daughtersNames: daughters.map(m=>m.name),
      possibleSpouses, possibleSpousesNames: possibleSpouses.map(m=>m.name),

      displayFatherName: fathers.find(f=>f.id==member.fatherId)?.name || '',
      displayMotherName: mothers.find(f=>f.id==member.motherId)?.name || '',
      displaySonsNames: sons.filter(s=>s.fatherId==member.id).map(s=>s.name),
      displayDaughtersNames: daughters.filter(d=>d.motherId==member.id).map(d=>d.name),
      displaySpouseName: possibleSpouses.find(s=>s.id==member.spouseId)?.name || ''
    });
  },

  // 点击修改按钮
  editField(e) {
    const field = e.currentTarget.dataset.field;
    this.setData({ editField: field });
  },

  closePopup() {
    this.setData({ editField: '' });
  },

  // 修改逻辑
  updateName(e) {
    const member = this.data.member;
    member.name = e.detail.value.trim();
    this.setData({ member, editField: '' });
    this.saveMember();
  },

  updateGender(e) {
    const member = this.data.member;
    member.gender = this.data.genders[e.detail.value];
    this.setData({ member, editField: '' });
    this.saveMember();
  },

  updateFather(e) {
    const father = this.data.fathers[e.detail.value];
    const member = this.data.member;
    member.fatherId = father.id;

    // 自动关联子女
    const sons = this.data.sons || [];
    sons.forEach(child => {
      if(child.fatherId !== father.id) {
        child.fatherId = father.id;
      }
    });

    this.setData({ member, editField: '' });
    this.saveMember();
  },

  updateMother(e) {
    const mother = this.data.mothers[e.detail.value];
    const member = this.data.member;
    member.motherId = mother.id;

    // 自动关联子女
    const daughters = this.data.daughters || [];
    daughters.forEach(child => {
      if(child.motherId !== mother.id) {
        child.motherId = mother.id;
      }
    });

    this.setData({ member, editField: '' });
    this.saveMember();
  },

  updateSpouse(e) {
    const spouse = this.data.possibleSpouses[e.detail.value];
    const member = this.data.member;
    member.spouseId = spouse.id;
    this.setData({ member, editField: '' });
    this.saveMember();
  },

  updateSon(e) {
    const son = this.data.sons[e.detail.value];
    son.fatherId = this.data.member.id;
    this.setData({ editField: '' });
    this.saveMember();
  },

  updateDaughter(e) {
    const daughter = this.data.daughters[e.detail.value];
    daughter.motherId = this.data.member.id;
    this.setData({ editField: '' });
    this.saveMember();
  },

  // 删除成员
  deleteMember() {
    const that = this;
    wx.showModal({
      title: '删除确认',
      content: `确定要删除成员 ${that.data.member.name} 吗？`,
      confirmText: '删除',
      cancelText: '取消',
      success(res) {
        if (res.confirm) {
          let members = wx.getStorageSync('members') || [];
          const memberId = that.data.member.id;

          // 删除该成员
          members = members.filter(m => m.id !== memberId);

          // 清理其他成员中与该成员的父母/配偶关联
          members.forEach(m => {
            if (m.fatherId === memberId) m.fatherId = null;
            if (m.motherId === memberId) m.motherId = null;
            if (m.spouseId === memberId) m.spouseId = null;
          });

          wx.setStorageSync('members', members);
          wx.showToast({ title: '删除成功', icon: 'success' });

          // 返回首页
          wx.navigateBack();
        }
      }
    });
  },

  // 保存成员数据
  saveMember() {
    const members = wx.getStorageSync('members') || [];
    const member = this.data.member;
    const idx = members.findIndex(m => m.id===member.id);
    if(idx>=0) members[idx] = member;
    else members.push(member);

    // 保存子女关联
    this.data.sons.forEach(s => {
      const si = members.findIndex(m => m.id === s.id);
      if(si>=0) members[si] = s;
    });
    this.data.daughters.forEach(d => {
      const di = members.findIndex(m => m.id === d.id);
      if(di>=0) members[di] = d;
    });

    wx.setStorageSync('members', members);
    this.refreshLists();
  },

  goBack() {
    wx.navigateBack();
  }
})
