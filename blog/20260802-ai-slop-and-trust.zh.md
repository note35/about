---
title: AI 能寫出程式碼，但能贏得信任嗎？用 agentic coding 貢獻 Linux、Kubernetes 與 CPython
excerpt: 我用 AI 把 patch 送進了 Linux、Kubernetes 與 CPython。真正困難的，是信任。
---

> AI-translated

繼上一篇關於蒙眼用 AI 向 Apache Airflow 送出 pull request（PR）的文章之後，我用 agentic coding 貢獻開源軟體（OSS）的旅程仍在持續。在那之後，我又陸續為 Linux、Kubernetes 和 CPython 做出了貢獻。這篇文章會總結我的貢獻、學到的東西，以及我對「AI slop」的看法。


# 我的貢獻

「Talk is cheap. Show me the code.」是我加入新的組織或社群時所信奉的原則。因此我相信，唯有我真的捲起袖子親自動手，這篇文章才有說服力。在這一節，我會逐一介紹我用 agentic coding 完成的一些貢獻。


## Linux

> AI 是一位平易近人又有耐心的導師。

### 門檻：沒有 GitHub 的工作流程

對許多開發者來說，為 Linux 做貢獻最大的障礙不是程式碼，而是那套「沒有 GitHub」的工作流程。你不能只是開個 PR 就好，而是得摸熟 `checkpatch.pl` 和 `get_maintainer.pl` 這類專門工具，再用 `git format-patch` 與 `git send-email` 透過 mailing list 寄送 patch。

如果沒有 AI，光是學會如何在這套傳統的貢獻流程中生存下來，是一道巨大又耗時的門檻。

### 解方：AI 導師

AI 讓這個令人望而生畏的流程變得一目了然。老實說，用 AI 為 Linux 做貢獻的感覺，就像參加了最棒的 PyCon sprint。這讓我想起當年還是新手工程師時，那些帶過我的資深導師。

就算我能在 Linux 社群裡找到一位真人導師，我大概也不會像問 AI 那樣毫無顧忌地發問。AI 會自動組出需要的指令、回答我所有「蠢」問題，讓我能完全專注在真正的開發工作上。

### 實作：找到題目並送出 patch

在 AI 時代之前，不管是哪個開源專案，光是搞清楚該從哪裡下手就讓人筋疲力盡。如今，這只需要一段對話。大約在 2025 年底，AI 幫我探索了 codebase，並建議了幾個切入點（Industrial I/O Subsystem KUnit，以及 Staging Drivers）。

憑著工程師的直覺，我選擇把測試遷移到 [**KUnit**](https://docs.kernel.org/dev-tools/kunit/index.html)：入門門檻相對低、不會弄壞核心系統，而且資深的 Linux 開發者很少花時間在這上面。[我第一個被合併的貢獻](https://github.com/torvalds/linux/commit/bf45794244ca1fb1c135754f36ff765eea01f9e6)是 `glob` 模組的 KUnit 測試遷移。（`random32` 的[第二個 patch](https://lore.kernel.org/lkml/?q=random32%3A+convert+selftest+to+KUnit) 目前預計將會被合併。）

以下是我和 AI 用 pair programming 的方式完成 `glob` patch 的過程：

1. **鎖定目標**：探索過 [lib](https://github.com/torvalds/linux/tree/master/lib) 之後，我在 [mailing list](https://lore.kernel.org/lkml/) 上確認目前沒有人在處理 `glob` 模組。
2. **起草**：AI 產生了第一版草稿，涵蓋了最終邏輯的 95%。除了一些特定架構的設定細節之外，大致上都是正確的。
3. **打磨**：我手動修正了剩下的 `arch/m68k/configs` 細節，在本機驗證過程式碼後，送出了 patch。
4. **迭代**：當人類 reviewer 給出回饋時，我只是把他們的建議再餵回給 AI。AI 完美地處理了每一項建議，patch 也順利被接受了。

## Kubernetes

> 重點：AI 扮演「探索與收斂」的領航員。

### 探索的漏斗

和我在 Linux 的經驗不同，要在 Kubernetes 裡找到合適的任務，需要經過多層次的探索。這個生態系非常龐大，所以我把 AI 當成領航員，幫助我收斂到一個具體的目標。

一開始，AI 建議了幾個切入點：處理 [Testgrid](https://testgrid.k8s.io/) 上的失敗、遷移 SIG-Instrumentation 的 log，或是為 Kubernetes Python Client 做貢獻。身為一個 Pythonista，我很自然地選了 Python Client。

接著，AI 進一步縮小範圍，提出了 Watch 最佳化、Async I/O 支援或 Kubeconfig 更新等方向。我選了 **Watch 最佳化**，因為 `watch` 機制是這個專案中不可或缺的核心元件。

### 避開「AI Slop」陷阱

當我們深入 Watch 最佳化在程式碼層級的細節後，AI 提出了幾個具體任務：重構 `ApiClient`、移除 Python 2 支援、加上 Type Hints，或是修正一個特定的「TODO BOOKMARK」。

*正是在這裡，人類的判斷變得至關重要*。我刻意避開了大規模的重構和語法更新（例如 Type Hints 或移除 Py2）。我知道，如果一個初次貢獻的人在沒有事先和社群互動的情況下，突然送出大量不涉及邏輯的程式碼變更，馬上就會被貼上「AI Slop」的標籤。

為了建立信任、避免得罪人，我挑了非常具體、範圍明確的「TODO BOOKMARK」修正。

### 實作

鎖定目標後，AI 帶我了解 watch 元件在底層實際上是如何運作的，並幫我確認這個問題可以被穩定地測試。這個 [PR](https://github.com/kubernetes-client/python/pull/2505) 順利被合併了。有趣的是，修正方式比我預期的簡單許多——讓我不禁納悶，當初它為什麼會被當成 TODO 擱置那麼久！

## CPython

> 重點：在「開發與溝通」上，AI 是一把雙面刃。

### 不一樣的策略：瞄準全壘打

CPython 一直都在我的開源夢想清單上。和 Linux、Kubernetes 不同，因為過去 [PyCon 演講](https://note35.github.io/about/talks)的經歷，我對 CPython 已經有一定程度的熟悉。也因為如此，我決定採取完全不同的策略。

我沒有去找小 bug，而是瞄準了一個出了名充滿爭議的題目：**多行 lambda**。我的目標是讓一個點子重獲新生，它來自我今年稍早寫的一份已被捨棄的 PyCon 提案。這次，我用 AI 幫我打造了一個功能完整的概念驗證（POC）：[lamdef](https://github.com/note35/lamdef/blob/main/pep-tbd.rst)。

### 鋒利的一面：如虎添翼的開發

在開發這一面，AI 強大得不可思議。在做 POC 的過程中，我必須深入研究 CPython 的核心建置指令（例如 `regen-pegen`、`regen-ast`、`regen-keyword` 和 `regen-token`）。

AI 幫我在這些指令中發現了一些支線任務的機會，例如修正編譯器警告和測試失敗。一路下來，我向 CPython 送出了四個 PR，其中兩個順利被合併，另一個則是後來才發現，需要比我們原先預期深入得多的架構修正。（我的貢獻請見：[1](https://github.com/python/cpython/pulls?q=is%3Apr+author%3Agkirchou) 和 [2](https://github.com/python/cpython/pulls?q=is%3Apr+author%3Anote35++_crossinterp.py)。）

### 鈍的一面：「人性」之牆

手握已經能動的 POC，我自豪地把提案發到了 [Python 討論區](https://discuss.python.org/t/typed-anonymous-functions-lamdef/105217)。我原本希望，有了真正能運作的程式碼，可以提升討論的層次，尤其這個主題[過去的爭論](https://discuss.python.org/t/are-better-lambdas-really-impossible/2446/15)都只停留在純理論。我想證明，AI 能讓歷來難以完成的實作變得可行。

*然後，我撞牆了。*

社群的討論焦點落在關於「人性」的爭論上——具體來說，是強烈反對用 AI 撰寫論壇貼文。社群對於維持只有人類參與的溝通，抱持著高度的防衛心。事實上，就在我的討論串之後不久，[另一位開發者提出的 lambda 表達式提案](https://discuss.python.org/t/optional-syntax-for-typed-lambda-expressions/105516/17)也遭遇了一模一樣的命運。


# AI Slop？一段自白

「AI slop」到底是什麼？這很大程度取決於你怎麼定義它。老實說，在某些比較嚴格的定義下，我可能就是製造它的人。但要理解社群為什麼這麼害怕它，我們必須越過程式碼本身，去看開源貢獻最根本的那條等式——一條已經被 AI 永久打破的等式。

以前：

> 產出一個 PR 的成本 ~= 審查一個 PR 的成本。

AI 時代：

> 產出一個 PR 的成本 << 審查一個 PR 的成本。

## 「用心」的貶值

過去，送出一個 PR 的成本很高。看看「產出一個 PR 的成本」以前包含了哪些事就知道了：

1. **脈絡（前置條件）**：你必須了解專案背景、找出具體的問題，並深入到程式碼層級的細節。
2. **組裝（建構）**：你必須把這些脈絡整合成一個有效、而且在本機驗證過的解法。
3. **交付（提交）**：光是要讓你的程式碼 commit 被看見，你就得遵守特定的貢獻指南。

正因為這個過程很複雜，它本身就是一道天然的過濾網。你必須真心在乎這個專案，才會願意走完整個流程。這份付出本身，就是你誠意的證明。

如今，這個成本變得很低。AI 讓任何人都能針對一個自己完全不了解的專案，快速產出並送出一個語法正確的 PR。「用心的證明」已經不復存在。

## 系統的防禦

當用心不復存在，螢幕另一端的「審查一個 PR 的成本」卻完全沒有改變。維護者不能用 AI 盲目地接受程式碼。他們仍然必須釐清問題、驗證解法、檢查 edge case，並為合併它承擔最終責任。

當「產出一個 PR 的成本」很低，「審查一個 PR 的成本」卻維持不變時，PR 的數量勢必會大幅增加。為了撐下去，開源專案正從兩個面向調整：提高提交 PR 的門檻，以及建立更好的流程來篩選要審查的內容。大多數專案正在導入更嚴格的 pre-submit 檢查，許多專案甚至整合了 AI 工具，以 AI 制 AI。在可預見的未來，很可能還會出現更多這類自動化防線。

## 弔詭之處：人性與信任

AI slop 反而強化了人與人之間的連結，也凸顯了人性的價值。當一個 PR 是由維護者從未合作過的「無名小卒」送出時，維護者就得花更多心力去審查它。這時，人與人之間的溝通就成了推進討論的關鍵因素。

贏得維護者的信任至關重要，而取得信任的策略並不是 AI 擅長的事。我們並沒有專為此目的訓練的模型。AI 可以引導人類做出貢獻，但人類終究要為自己貢獻的內容負責。在缺乏足夠脈絡的情況下，AI 不知道最合適的目標是什麼，很容易就挑中維護者一眼就認定是 AI slop 的東西。

## PR 之外：不受影響的地帶

這也是為什麼基本 PR 以外的開源開發，大致上沒有受到影響。一般的 PR 通常和 bug 修正與可重現的問題有關。然而，設計層級的變更和新功能，顯然不在 AI slop 的範圍內。如果有維護者直接接受由 AI 做出來的新功能，我會很驚訝；這種事總是需要經過幾輪人與人之間的溝通。

這又讓我想起在 CPython 的經驗。即使 AI 能產出一個絕妙的點子，還附上能運作的 POC，但若缺少以人性為基礎的信任，討論就很難推進。這是一個殘酷但寶貴的教訓：**AI 可以輕鬆寫出程式碼，但它無法幫你贏得信任，而這份信任正是針對設計層級問題展開對話的前提。**

事實上，我後來才知道，這件事遠遠不只發生在開源領域。能夠與「AI 懷疑論者」有效溝通與協作的能力，正逐漸成為業界許多企業新職位所要求的軟實力。

# 我的心得

透過這趟旅程，我發現了幾個正在發生、並將形塑開源未來的趨勢：

- **雙向導入 AI**：AI 的導入正在兩邊對稱地發生。維護者正積極地把 AI 用在 code review、自動修正、pre-submit 檢查和文件撰寫上。因此，留給人類貢獻者的「簡單」bug 修正機會，很可能會越來越少。唯一剩下的阻礙，是維護者是否願意採用這些自動化的 PR agent。
- **指南的標準化**：貢獻規範正變得越來越嚴謹。貢獻者用 AI 快速適應這些嚴格的規則，而維護者也能參考其他指標性專案，輕鬆起草並落實相關政策。
- **信任的溢價**：因為 AI 大幅降低了技術上的入門門檻，程式碼的基本價值也隨之下降。因此，信任依然一樣難以取得——甚至更難。
- **人性成為核心競爭力**：人與人之間的溝通比以往任何時候都更重要。懂得如何與拒絕使用 AI、或是反感審查 AI 生成程式碼的人合作，是 AI 時代不可或缺的新軟實力。

希望這篇文章能幫助你在不斷變化的開源生態中找到方向。我一定會繼續探索開源貢獻，並在過程中分享更多心得。
