import { useState } from 'react';
import Joyride, { CallBackProps, STATUS, Step } from 'react-joyride';
import { Button } from '@/app/components/ui/button';
import { HelpCircle } from 'lucide-react';

export function InteractiveTutorial() {
  const [run, setRun] = useState(false);

  const steps: Step[] = [
    {
      target: 'body',
      content: (
        <div className="space-y-3">
          <h3 className="font-bold text-lg">Welcome to Green Solvency Emissions Calculator 🌱</h3>
          <p className="text-sm">This enterprise-grade system implements IMMC 2026 mathematical models for calculating Net CO₂ Emissions in inventory management.</p>
          <p className="text-sm text-muted-foreground">Let's explore the key features of your Financial & Environmental Audit Terminal.</p>
        </div>
      ),
      placement: 'center',
      disableBeacon: true,
    },
    {
      target: '[data-tour="product-search"]',
      content: (
        <div className="space-y-2">
          <h4 className="font-semibold">Product Database Search</h4>
          <p className="text-sm">Access our comprehensive database of 40+ products with pre-configured LCA emission factors. Type to search or create custom products for manual entry.</p>
        </div>
      ),
      placement: 'bottom',
    },
    {
      target: '[data-tour="supplier-allocation"]',
      content: (
        <div className="space-y-2">
          <h4 className="font-semibold">Multi-Supplier Transport Configuration</h4>
          <p className="text-sm"><strong>Individual Transport Settings:</strong> Each supplier can have custom transport modes and distances. Click the settings icon on any supplier card to configure per-supplier transport parameters.</p>
          <div className="mt-2 p-2 bg-blue-50 rounded text-xs">
            <strong>Note:</strong> Smart Pricing and Advanced Transport settings appear after selecting a product.
          </div>
        </div>
      ),
      placement: 'bottom',
    },
    {
      target: '[data-tour="facility-settings"]',
      content: (
        <div className="space-y-2">
          <h4 className="font-semibold">Facility-Level Parameters</h4>
          <p className="text-sm">Configure retail and warehouse areas (m²) to calculate facility-level operational and storage emissions. These parameters affect fixed costs in the total inventory summary.</p>
        </div>
      ),
      placement: 'bottom',
    },
    {
      target: '[data-tour="inventory-tab"]',
      content: (
        <div className="space-y-2">
          <h4 className="font-semibold">Inventory Dashboard</h4>
          <p className="text-sm">Comprehensive table view with professional ASCII indicators, LaTeX-rendered mathematical formulas (via KaTeX), and detailed emission breakdowns for all products.</p>
        </div>
      ),
      placement: 'bottom',
    },
    {
      target: '[data-tour="accuracy-tab"]',
      content: (
        <div className="space-y-2">
          <h4 className="font-semibold">Section 4 Accuracy Refinements</h4>
          <p className="text-sm">Advanced features including:</p>
          <ul className="text-sm space-y-1 ml-4">
            <li>• Carbon Portfolio Dashboard with risk assessment</li>
            <li>• End-of-Day Reconciliation for actual waste logging</li>
            <li>• Psychometric parameters (k<sub>i</sub>/β<sub>i</sub>) for sales probability</li>
          </ul>
        </div>
      ),
      placement: 'bottom',
    },
    {
      target: '[data-tour="multi-supplier-tab"]',
      content: (
        <div className="space-y-2">
          <h4 className="font-semibold">Multi-Supplier Transport Analysis</h4>
          <p className="text-sm">Comprehensive transport emission analysis across multiple suppliers with visual charts, breakdowns by supplier, and refrigerated vs. non-refrigerated transport comparisons.</p>
        </div>
      ),
      placement: 'bottom',
    },
    {
      target: '[data-tour="supply-chain-tab"]',
      content: (
        <div className="space-y-2">
          <h4 className="font-semibold">Supply Chain Intelligence</h4>
          <p className="text-sm">Enterprise supplier database with logistics profiles, carbon impact analysis, and comprehensive transport distance data from Table 13 (geodesic distances).</p>
        </div>
      ),
      placement: 'bottom',
    },
    {
      target: 'body',
      content: (
        <div className="space-y-3">
          <h3 className="font-bold text-lg">Tutorial Complete! 🎉</h3>
          <p className="text-sm">You're ready to start calculating emissions:</p>
          <ol className="text-sm space-y-1 ml-4 list-decimal">
            <li>Search for a product from the database</li>
            <li>Add supplier sources with custom transport settings</li>
            <li>Configure pricing and advanced parameters</li>
            <li>Add to inventory and view comprehensive analytics</li>
          </ol>
          <p className="text-xs text-muted-foreground mt-3 pt-3 border-t">
            💡 Tip: Click the <HelpCircle className="inline size-3" /> Tutorial button anytime to restart this guide.
          </p>
        </div>
      ),
      placement: 'center',
    },
  ];

  const handleJoyrideCallback = (data: CallBackProps) => {
    const { status } = data;
    const finishedStatuses: string[] = [STATUS.FINISHED, STATUS.SKIPPED];

    if (finishedStatuses.includes(status)) {
      setRun(false);
    }
  };

  return (
    <>
      <Button
        variant="outline"
        size="sm"
        onClick={() => setRun(true)}
        className="gap-2"
        data-tour="tutorial-button"
      >
        <HelpCircle className="size-4" />
        Tutorial
      </Button>

      <Joyride
        steps={steps}
        run={run}
        continuous
        showProgress
        showSkipButton
        callback={handleJoyrideCallback}
        styles={{
          options: {
            primaryColor: '#16a34a',
            zIndex: 10000,
          },
          tooltip: {
            fontSize: '14px',
            padding: '20px',
          },
          buttonNext: {
            backgroundColor: '#16a34a',
            fontSize: '14px',
            padding: '8px 16px',
          },
          buttonBack: {
            color: '#64748b',
            fontSize: '14px',
          },
          buttonSkip: {
            color: '#94a3b8',
            fontSize: '13px',
          },
        }}
        locale={{
          back: 'Back',
          close: 'Close',
          last: 'Finish',
          next: 'Next',
          skip: 'Skip Tutorial',
        }}
      />
    </>
  );
}