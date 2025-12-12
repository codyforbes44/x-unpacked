import { useState, ReactNode } from 'react';
import { useIsMobile } from '@/hooks/use-mobile';
import MobileNav from './MobileNav';
import MobileHeader from './MobileHeader';
import MobileSidebar from './MobileSidebar';
import MobileComposeFAB from './MobileComposeFAB';
import EnhancedSidebar from '@/components/EnhancedSidebar';
import RightSidebar from '@/components/RightSidebar';

interface ResponsiveLayoutProps {
  children: ReactNode;
  title?: string;
  showBackButton?: boolean;
  showRightSidebar?: boolean;
  headerRightAction?: ReactNode;
  hideHeader?: boolean;
}

const ResponsiveLayout = ({ 
  children, 
  title,
  showBackButton = false,
  showRightSidebar = true,
  headerRightAction,
  hideHeader = false,
}: ResponsiveLayoutProps) => {
  const isMobile = useIsMobile();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Mobile layout
  if (isMobile) {
    return (
      <div className="min-h-screen bg-background pb-14">
        {!hideHeader && (
          <MobileHeader 
            title={title}
            showBackButton={showBackButton}
            onMenuClick={() => setSidebarOpen(true)}
            rightAction={headerRightAction}
          />
        )}
        
        <MobileSidebar 
          open={sidebarOpen} 
          onOpenChange={setSidebarOpen} 
        />
        
        <main className="min-h-[calc(100vh-3.5rem)]">
          {children}
        </main>
        
        <MobileComposeFAB />
        <MobileNav />
      </div>
    );
  }

  // Desktop layout
  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto flex">
        {/* Left Sidebar - hidden on tablet, full on desktop */}
        <div className="w-20 xl:w-72 flex-shrink-0">
          <EnhancedSidebar />
        </div>
        
        {/* Main Content */}
        <main className="flex-1 max-w-[600px] border-x border-border min-h-screen">
          {children}
        </main>
        
        {/* Right Sidebar - hidden on tablet, visible on lg+ */}
        {showRightSidebar && (
          <div className="hidden lg:block w-80 flex-shrink-0">
            <RightSidebar />
          </div>
        )}
      </div>
    </div>
  );
};

export default ResponsiveLayout;
