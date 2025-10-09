
export const getCurrentUser = (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Not authenticated' });
    }

    res.status(200).json({
      success: true,
      user: {
        id: req.user._id,
        fullname: req.user.fullname,
        email: req.user.email,
        mobile: req.user.mobile,
        role: req.user.role,
        createdAt: req.user.createdAt
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
};
