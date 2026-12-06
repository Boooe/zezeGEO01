import { useEffect, type ReactNode } from 'react';
import { useSearchParams } from 'react-router-dom';

/**
 * 给复用同一个 Hub 页面的新路由补默认 tab。
 * 例：/keyword/rank 复用 KeywordsHubPage，进入时自动补 ?tab=monitor。
 * 只在 URL 缺少 tab 时写入一次，不影响用户后续切换。
 */
const TabDefault = ({ tab, children }: { tab: string; children: ReactNode }) => {
  const [searchParams, setSearchParams] = useSearchParams();

  useEffect(() => {
    if (searchParams.get('tab')) return;
    const next = new URLSearchParams(searchParams);
    next.set('tab', tab);
    setSearchParams(next, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab]);

  return <>{children}</>;
};

export default TabDefault;
