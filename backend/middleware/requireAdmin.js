
import supabase from '../supabaseClient.js';

export async function requireAdmin(req, res, next) {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader?.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required.',
      });
    }

    const token = authHeader.slice(7).trim();

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser(token);

    if (authError || !user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid or expired session.',
      });
    }

    const { data: adminRole, error: roleError } = await supabase
      .from('user_roles')
      .select('role')
      .eq('user_id', user.id)
      .eq('role', 'admin')
      .maybeSingle();

    if (roleError) {
      console.error('ADMIN ROLE CHECK ERROR:', roleError);

      return res.status(500).json({
        success: false,
        message: 'Unable to verify administrator access.',
      });
    }

    if (!adminRole) {
      return res.status(403).json({
        success: false,
        message: 'Administrator access denied.',
      });
    }

    req.admin = {
      id: user.id,
      email: user.email,
    };

    next();
  } catch (error) {
    console.error('ADMIN AUTHENTICATION ERROR:', error);

    return res.status(500).json({
      success: false,
      message: 'Unable to authenticate administrator.',
    });
  }
}
