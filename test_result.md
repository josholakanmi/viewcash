#====================================================================================================
# START - Testing Protocol - DO NOT EDIT OR REMOVE THIS SECTION
#====================================================================================================

# THIS SECTION CONTAINS CRITICAL TESTING INSTRUCTIONS FOR BOTH AGENTS
# BOTH MAIN_AGENT AND TESTING_AGENT MUST PRESERVE THIS ENTIRE BLOCK

# Communication Protocol:
# If the `testing_agent` is available, main agent should delegate all testing tasks to it.
#
# You have access to a file called `test_result.md`. This file contains the complete testing state
# and history, and is the primary means of communication between main and the testing agent.
#
# Main and testing agents must follow this exact format to maintain testing data. 
# The testing data must be entered in yaml format Below is the data structure:
# 
## user_problem_statement: {problem_statement}
## backend:
##   - task: "Task name"
##     implemented: true
##     working: true  # or false or "NA"
##     file: "file_path.py"
##     stuck_count: 0
##     priority: "high"  # or "medium" or "low"
##     needs_retesting: false
##     status_history:
##         -working: true  # or false or "NA"
##         -agent: "main"  # or "testing" or "user"
##         -comment: "Detailed comment about status"
##
## frontend:
##   - task: "Task name"
##     implemented: true
##     working: true  # or false or "NA"
##     file: "file_path.js"
##     stuck_count: 0
##     priority: "high"  # or "medium" or "low"
##     needs_retesting: false
##     status_history:
##         -working: true  # or false or "NA"
##         -agent: "main"  # or "testing" or "user"
##         -comment: "Detailed comment about status"
##
## metadata:
##   created_by: "main_agent"
##   version: "1.0"
##   test_sequence: 0
##   run_ui: false
##
## test_plan:
##   current_focus:
##     - "Task name 1"
##     - "Task name 2"
##   stuck_tasks:
##     - "Task name with persistent issues"
##   test_all: false
##   test_priority: "high_first"  # or "sequential" or "stuck_first"
##
## agent_communication:
##     -agent: "main"  # or "testing" or "user"
##     -message: "Communication message between agents"

# Protocol Guidelines for Main agent
#
# 1. Update Test Result File Before Testing:
#    - Main agent must always update the `test_result.md` file before calling the testing agent
#    - Add implementation details to the status_history
#    - Set `needs_retesting` to true for tasks that need testing
#    - Update the `test_plan` section to guide testing priorities
#    - Add a message to `agent_communication` explaining what you've done
#
# 2. Incorporate User Feedback:
#    - When a user provides feedback that something is or isn't working, add this information to the relevant task's status_history
#    - Update the working status based on user feedback
#    - If a user reports an issue with a task that was marked as working, increment the stuck_count
#    - Whenever user reports issue in the app, if we have testing agent and task_result.md file so find the appropriate task for that and append in status_history of that task to contain the user concern and problem as well 
#
# 3. Track Stuck Tasks:
#    - Monitor which tasks have high stuck_count values or where you are fixing same issue again and again, analyze that when you read task_result.md
#    - For persistent issues, use websearch tool to find solutions
#    - Pay special attention to tasks in the stuck_tasks list
#    - When you fix an issue with a stuck task, don't reset the stuck_count until the testing agent confirms it's working
#
# 4. Provide Context to Testing Agent:
#    - When calling the testing agent, provide clear instructions about:
#      - Which tasks need testing (reference the test_plan)
#      - Any authentication details or configuration needed
#      - Specific test scenarios to focus on
#      - Any known issues or edge cases to verify
#
# 5. Call the testing agent with specific instructions referring to test_result.md
#
# IMPORTANT: Main agent must ALWAYS update test_result.md BEFORE calling the testing agent, as it relies on this file to understand what to test next.

#====================================================================================================
# END - Testing Protocol - DO NOT EDIT OR REMOVE THIS SECTION
#====================================================================================================



#====================================================================================================
# Testing Data - Main Agent and testing sub agent both should log testing data below this section
#====================================================================================================

user_problem_statement: |
  Iteration 3 (this session): "redesign the creator and brand homepage in this repository, add gif
  files in the hero banner for both creator and brand homepage, use the PRD document attached
  for more information"

  User choices during clarification:
  1. Full rebrand ViewPay → Viewly Africa (align with PRD v2.0 "analytics-first repositioning")
  2. Redesign entire homepage
  3. Free stock GIFs from Giphy/Tenor + contextual Unsplash imagery
  4. Keep current "Get Paid. Every View. In Naira." messaging with GIF visuals added
  5. Add all PRD-mentioned sections (Viewly Score badge, Verified vs Fake reach, dashboard preview)

frontend:
  - task: "Global rebrand ViewPay → Viewly Africa"
    implemented: true
    working: "NA"
    file: "frontend/src/**"
    stuck_count: 0
    priority: "high"
    needs_retesting: false
    status_history:
        - working: "NA"
          agent: "main"
          comment: "Ran sed replacement across all frontend src+public files. Updated ViewPay→Viewly, VIEWPAY→VIEWLY, viewpayafrica.com→viewlyafrica.com, and localStorage keys viewpay-* → viewly-*. 118 matches → 0 remaining. Header/Footer/Auth modal/dashboards all show 'Viewly Africa'."
  - task: "Hero redesign with GIF/animated media panel (both modes)"
    implemented: true
    working: "NA"
    file: "frontend/src/components/sections/HeroMediaPanel.jsx, AigocyHero.jsx"
    stuck_count: 0
    priority: "high"
    needs_retesting: true
    status_history:
        - working: "NA"
          agent: "main"
          comment: "Created HeroMediaPanel with layered animated visuals: (1) contextual primary image from Unsplash with Ken-Burns animation, (2) themed gradient/vignette overlays, (3) animated CSS scan-line, (4) small Giphy .gif corner insert as 'Recording/Feed live' widget, (5) three floating dashboard badges (Score/Payout/Verified for creator; Bot-audit/CPM/ROI for brand) that overflow the panel for depth. Hero grid restructured to 7/5 column split. Ken Burns and scanline keyframes added to index.css."
  - task: "New PRD section — ViewlyScoreShowcase (Growth Engine)"
    implemented: true
    working: "NA"
    file: "frontend/src/components/sections/ViewlyScoreShowcase.jsx"
    stuck_count: 0
    priority: "high"
    needs_retesting: true
    status_history:
        - working: "NA"
          agent: "main"
          comment: "Mode-aware section (01) built. Creator headline 'What's your Viewly Score?' · Brand 'Vet any creator with one number.' Includes animated SVG ring at 87 score, 3 metric breakdown bars, 3 stat cards, and dual CTA. Applies Aigocy signature (01)/03 markers, editorial serif accent word."
  - task: "New PRD section — VerifiedVsFakeReach comparison"
    implemented: true
    working: "NA"
    file: "frontend/src/components/sections/VerifiedVsFakeReach.jsx"
    stuck_count: 0
    priority: "high"
    needs_retesting: true
    status_history:
        - working: "NA"
          agent: "main"
          comment: "Section (02) side-by-side comparison. Left: 'Raw platform count' in red with 5 negative items and inflated 1.24M. Right: 'Viewly Verified' with 5 positive items and 508k. Below: animated bar strip visualising the gap (41% real). Mode-aware headline: 'Never buy fake reach again' (brand) / 'Prove your audience is real' (creator)."
  - task: "New PRD section — DashboardPreview (dashboard-grade UI)"
    implemented: true
    working: "NA"
    file: "frontend/src/components/sections/DashboardPreview.jsx"
    stuck_count: 0
    priority: "high"
    needs_retesting: true
    status_history:
        - working: "NA"
          agent: "main"
          comment: "Section (03) full dashboard mock with browser chrome, sidebar, 3 KPI cards, animated sparkline (SVG polyline pathLength), by-platform bar chart, 3-row campaign table with status dots, and recent verified clip card. Mode-aware — Creator KPIs (views/earnings/score) vs Brand KPIs (creators/CPM/reach). CTA links to /creator-dashboard or /brand-dashboard."
  - task: "HomePage wires new sections"
    implemented: true
    working: "NA"
    file: "frontend/src/pages/HomePage.jsx"
    stuck_count: 0
    priority: "high"
    needs_retesting: true
    status_history:
        - working: "NA"
          agent: "main"
          comment: "Order: Hero → PartnerMarquee → ViewlyScoreShowcase → VerifiedVsFakeReach → EarningsCalculatorV2 → DashboardPreview → mode-specific (CreatorProcess or BrandServices+BrandProcess+BrandComparisonV2) → Testimonials → FinalCTAV2. Compiles cleanly, no lint errors."

metadata:
  created_by: "main_agent"
  version: "1.0"
  test_sequence: 3
  run_ui: false

test_plan:
  current_focus:
    - "Hero redesign with GIF/animated media panel (both modes)"
    - "New PRD section — ViewlyScoreShowcase (Growth Engine)"
    - "New PRD section — VerifiedVsFakeReach comparison"
    - "New PRD section — DashboardPreview (dashboard-grade UI)"
  stuck_tasks: []
  test_all: false
  test_priority: "high_first"

agent_communication:
    - agent: "main"
      message: |
        Iteration 3 delivered a homepage rebrand + redesign per Viewly Africa PRD v2.0.
        Completed:
          • Global ViewPay → Viewly Africa rebrand across all frontend files (118 matches → 0).
          • Hero: split 7/5 layout, added HeroMediaPanel with Unsplash contextual image + Ken-Burns
            animation + Giphy corner GIF insert + animated scanline + 3 floating dashboard badges.
          • Three new PRD-driven sections: ViewlyScoreShowcase (growth engine), VerifiedVsFakeReach
            (fake-reach comparison), DashboardPreview (dashboard-grade UI).
        All sections are mode-aware (creator/brand switch instantly). No backend changes.
        Frontend compiles cleanly, no console errors observed in screenshots.