Page({
  data: {
    member: {
      id: null,
      name: '',
      gender: '',
      fatherId: null,
      motherId: null,
      spouseId: null
    },
    members: [],
    fathers: [],
    mothers: [],
    possibleSpouses: [],
    fatherName: '',
    motherName: '',
    spouseName: '',
    sons: [],
    daughters: []
  },

  onLoad() {
    const members = wx.getStorageSync('members') || [];
    this.setData({ members });
    this.refreshLists();
  },

  refreshLists() {
    const { members, member } = this.data;

    const fathers = members.filter(m => m.id && m.name && m.gender === '男');
    const mothers = members.filter(m => m.id && m.name && m.gender === '女');
    const possibleSpouses = members.filter(m => m.id && m.name);

    const fatherName = fathers.find(f => f.id === member.fatherId)?.name || '';
    const motherName = mothers.find(m => m.id === member.motherId)?.name || '';
    const spouseName = possibleSpouses.find(s => s.id === member.spouseId)?.name || '';

    const sons = members.filter(m => m.fatherId === member.id && m.gender === '男');
    const daughters = members.filter(m => m.motherId === member.id && m.gender === '女');

    this.setData({ fathers, mothers, possibleSpouses, fatherName, motherName, spouseName, sons, daughters });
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
          self.refreshLists();
        }
      }
    });
  },

  editGender() {
    const self = this;
    wx.showActionSheet({
      itemList: ['男', '女'],
      success(res) {
        const member = self.data.member;
        member.gender = res.tapIndex === 0 ? '男' : '女';
        self.setData({ member });
        self.refreshLists();
      },
      fail(err) {
        console.error('选择性别失败', err);
      }
    });
  },

  editFather() {
    const self = this;
    const fathers = self.data.fathers;
    if (!fathers.length) {
      wx.showToast({ title: '没有可选父亲', icon: 'none', duration: 1200 });
      return;
    }
    wx.showActionSheet({
      itemList: fathers.map(f => f.name),
      success(res) {
        const selected = fathers[res.tapIndex];
        const member = self.data.member;
        member.fatherId = selected.id;
        self.setData({ member });
        self.refreshLists();
      }
    });
  },

  editMother() {
    const self = this;
    const mothers = self.data.mothers;
    if (!mothers.length) {
      wx.showToast({ title: '没有可选母亲', icon: 'none', duration: 1200 });
      return;
    }
    wx.showActionSheet({
      itemList: mothers.map(m => m.name),
      success(res) {
        const selected = mothers[res.tapIndex];
        const member = self.data.member;
        member.motherId = selected.id;
        self.setData({ member });
        self.refreshLists();
      }
    });
  },

  editSpouse() {
    const self = this;
    const spouses = self.data.members.filter(m => m.id && m.name && m.id !== self.data.member.id && m.gender !== self.data.member.gender);
    if (!spouses.length) {
      wx.showToast({ title: '没有可选配偶', icon: 'none', duration: 1200 });
      return;
    }
    wx.showActionSheet({
      itemList: spouses.map(s => s.name),
      success(res) {
        const selected = spouses[res.tapIndex];
        const member = self.data.member;
        member.spouseId = selected.id;
        self.setData({ member });
        self.refreshLists();
      }
    });
  },

  editSon() {
    const self = this;
    const sons = self.data.members.filter(m => m.id && m.name && m.gender === '男' && m.id !== self.data.member.id);
    if (!sons.length) {
      wx.showToast({ title: '没有可选儿子', icon: 'none', duration: 1200 });
      return;
    }
    wx.showActionSheet({
      itemList: sons.map(s => s.name),
      success(res) {
        const selected = sons[res.tapIndex];
        selected.fatherId = self.data.member.id;
        self.refreshLists();
      }
    });
  },

  editDaughter() {
    const self = this;
    const daughters = self.data.members.filter(m => m.id && m.name && m.gender === '女' && m.id !== self.data.member.id);
    if (!daughters.length) {
      wx.showToast({ title: '没有可选女儿', icon: 'none', duration: 1200 });
      return;
    }
    wx.showActionSheet({
      itemList: daughters.map(d => d.name),
      success(res) {
        const selected = daughters[res.tapIndex];
        selected.motherId = self.data.member.id;
        self.refreshLists();
      }
    });
  },

  saveMember() {
    const member = this.data.member;
    if (!member.name) {
      wx.showToast({ title: '请输入姓名', icon: 'none', duration: 1200 });
      return;
    }

    let members = wx.getStorageSync('members') || [];
    if (!member.id) {
      member.id = Date.now();
      members.push(member);
    } else {
      const idx = members.findIndex(m => m.id === member.id);
      members[idx] = member;
    }
    wx.setStorageSync('members', members);

    wx.showToast({ title: '保存成功', icon: 'success', duration: 1200 });
    wx.navigateBack();
  }
});
