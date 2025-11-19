Page({
  data: {
    member: {},
    members: [],

    fathers: [],
    mothers: [],
    sons: [],
    daughters: [],
    possibleSpouses: [],

    displayFatherName: '未选择',
    displayMotherName: '未选择',
    displaySonsNames: [],
    displayDaughtersNames: [],
    displaySpouseName: '未选择'
  },

  onLoad(options) {
    const members = wx.getStorageSync('members') || [];
    const memberId = Number(options.id);
    const member = members.find(m => m.id === memberId) || {};

    this.setData({ member, members });
    this.refreshLists();
  },

  refreshLists() {
    const { members, member } = this.data;

    const fathers = members.filter(m => m.id && m.name && m.gender === '男' && m.id !== member.id);
    const mothers = members.filter(m => m.id && m.name && m.gender === '女' && m.id !== member.id);
    const sons = members.filter(m => m.id && m.name && m.gender === '男' && m.fatherId === member.id);
    const daughters = members.filter(m => m.id && m.name && m.gender === '女' && m.motherId === member.id);
    const possibleSpouses = members.filter(m => m.id && m.name && m.id !== member.id && m.gender !== member.gender);

    this.setData({
      fathers,
      mothers,
      sons,
      daughters,
      possibleSpouses,
      displayFatherName: fathers.find(f => f.id === member.fatherId)?.name || '未选择',
      displayMotherName: mothers.find(f => f.id === member.motherId)?.name || '未选择',
      displaySonsNames: sons.map(s => s.name),
      displayDaughtersNames: daughters.map(d => d.name),
      displaySpouseName: possibleSpouses.find(s => s.id === member.spouseId)?.name || '未选择'
    });
  },

  editName() {
    const self = this;
    wx.showModal({
      title: '修改姓名',
      editable: true,
      placeholderText: '请输入姓名',
      success(res) {
        if (res.confirm && res.content.trim()) {
          const member = self.data.member;
          member.name = res.content.trim();
          self.setData({ member });
          self.saveMember();
        }
      }
    });
  },

  editGender() {
    const self = this;
    wx.showActionSheet({
      itemList: ['男','女'],
      success: (res) => {
        const member = self.data.member;
        member.gender = res.tapIndex === 0 ? '男' : '女';
        self.setData({ member });
        self.saveMember();
      }
    });
  },

  editFather() {
    const self = this;
    const fathers = self.data.fathers;
    if (fathers.length === 0) {
      wx.showToast({ title: '没有可选父亲', icon: 'none', duration: 1200 });
      return;
    }
    wx.showActionSheet({
      itemList: fathers.map(f => f.name),
      success: (res) => {
        const selectedFather = fathers[res.tapIndex];
        const member = self.data.member;
        member.fatherId = selectedFather.id;
        self.setData({ member });
        self.saveMember();
      }
    });
  },

  editMother() {
    const self = this;
    const mothers = self.data.mothers;
    if (mothers.length === 0) {
      wx.showToast({ title: '没有可选母亲', icon: 'none', duration: 1200 });
      return;
    }
    wx.showActionSheet({
      itemList: mothers.map(m => m.name),
      success: (res) => {
        const selectedMother = mothers[res.tapIndex];
        const member = self.data.member;
        member.motherId = selectedMother.id;
        self.setData({ member });
        self.saveMember();
      }
    });
  },

  editSpouse() {
    const self = this;
    const spouses = self.data.members
      .filter(m => m.id && m.name)
      .filter(m => m.id !== self.data.member.id && m.gender !== self.data.member.gender);

    if (spouses.length === 0) {
      wx.showToast({ title: '没有可选配偶', icon: 'none', duration: 1200 });
      return;
    }

    wx.showActionSheet({
      itemList: spouses.map(s => s.name),
      success: (res) => {
        const selectedSpouse = spouses[res.tapIndex];
        const member = self.data.member;
        member.spouseId = selectedSpouse.id;
        self.setData({ member });
        self.saveMember();
      }
    });
  },

  editSon() {
    const self = this;
    const sons = self.data.members.filter(m => m.id && m.name && m.gender === '男' && m.id !== self.data.member.id);
    if (sons.length === 0) {
      wx.showToast({ title: '没有可选儿子', icon: 'none', duration: 1200 });
      return;
    }
    wx.showActionSheet({
      itemList: sons.map(s => s.name),
      success: (res) => {
        const selectedSon = sons[res.tapIndex];
        selectedSon.fatherId = self.data.member.id;
        self.saveMember();
      }
    });
  },

  editDaughter() {
    const self = this;
    const daughters = self.data.members.filter(m => m.id && m.name && m.gender === '女' && m.id !== self.data.member.id);
    if (daughters.length === 0) {
      wx.showToast({ title: '没有可选女儿', icon: 'none', duration: 1200 });
      return;
    }
    wx.showActionSheet({
      itemList: daughters.map(d => d.name),
      success: (res) => {
        const selectedDaughter = daughters[res.tapIndex];
        selectedDaughter.motherId = self.data.member.id;
        self.saveMember();
      }
    });
  },

  deleteMember() {
    const self = this;
    wx.showModal({
      title: '确认删除',
      content: '删除成员将同时解除其与父母、配偶、子女的关联，确认删除吗？',
      success(res) {
        if (res.confirm) {
          let members = self.data.members.filter(m => m.id !== self.data.member.id);
          members.forEach(m => {
            if (m.fatherId === self.data.member.id) m.fatherId = null;
            if (m.motherId === self.data.member.id) m.motherId = null;
            if (m.spouseId === self.data.member.id) m.spouseId = null;
          });
          wx.setStorageSync('members', members);
          wx.showToast({ title: '删除成功', icon: 'success', duration: 1200 });
          wx.navigateBack();
        }
      }
    });
  },

  saveMember() {
    const member = this.data.member;
    let members = wx.getStorageSync('members') || [];
    const idx = members.findIndex(m => m.id === member.id);

    if (idx >= 0) {
      members[idx] = member;
    } else {
      members.push(member);
    }

    wx.setStorageSync('members', members);
    this.setData({ members });
    this.refreshLists();
  }
});
