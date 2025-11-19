Page({
  data: {
    members: []
  },

  onShow() {
    const members = wx.getStorageSync('members') || [];
    this.setData({ members });
  },

  goAddMember() {
    wx.navigateTo({
      url: '/pages/addMember/addMember'
    });
  },

  goDetail(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: '/pages/memberDetail/memberDetail?id=' + id
    });
  }
});
