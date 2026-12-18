---
title: AI 上工：蒙眼送 PR 給 Airflow
excerpt: AI 能蒙眼送出 PR 嗎？一場在 PyCon JP 2025 針對 Apache Airflow 進行的「vibe coding」實驗。
---

> AI-translated

Vibe coding 很棒，但純粹由 AI 驅動的工作流程，真的能為開源專案出一份力嗎？為了實際驗證，我在 [PyCon JP 2025 sprint](https://pyconjp.connpass.com/event/361701/) 設計了一場極端的實驗。

Sprint 是很經典的開發者聚會：維護者、貢獻者和新手齊聚一堂，一起解決開源 repo 中真實存在的 issue。通常維護者會帶你看某個 bug 或功能，接著你就一頭栽進去、開始 debug，最後送出 pull request。

在這次實驗中，我給自己設下了一連串嚴格的限制：

- **只當中間人**：我只扮演維護者與 AI 之間的橋梁。
- **不看 issue**：手上這個 issue 的內容，我一個字都不讀。
- **不碰程式碼**：我自己絕不修改程式碼，patch 一律由 AI 產生。
- **不實際執行驗證**：我和 AI 都不執行程式碼；patch 從頭到尾都不會被執行，只經過 review。

換句話說，這是一次蒙眼的開源貢獻：AI 要試著修好一個它連存在都不知道的問題。這個實驗會告訴我們，AI 在單打獨鬥的情況下，是否仍能產出有意義、維護者願意接受的 pull request——以及這是否會是未來貢獻流程的一種可行模式。

所以下一步，就是找一個能把理論付諸實踐的目標。


# 目標：Apache Airflow

在 sprint 現場，我坐在兩位 Airflow 維護者 [Lee Wei](https://github.com/Lee-W) 和 [TP](https://github.com/uranusjr) 旁邊。雖然我從沒跟他們直接合作過，但以前在社群活動上見過他們，也聽說過他們主持 sprint 的亮眼經歷。Apache Airflow 的影響力廣泛，是理想的試驗場；這些因素讓我有信心向他們提出這個不按牌理出牌的實驗。

我向他們說明了我的計畫，並請他們推薦幾個適合在 sprint 處理的 issue。Lee Wei 提供了 https://github.com/apache/airflow/issues/55521 和 https://github.com/apache/airflow/issues/53474 兩個可能的選項。

結果第一個 issue 並不適合。它不符合我的第四個條件——**不實際執行驗證**——因為它需要執行程式碼，而我們無法取得執行結果。當我把這個 issue 餵進 prompt 時，AI 立刻就察覺到這個不相符的地方。

排除第一個 issue 之後，我把注意力轉向第二個，開始了 vibe coding 的流程。


# Vibe coding

到了 2025 年，「vibe coding」體驗中最令人興奮的部分，仍然發生在一開始。最初的火花過後，為了讓程式碼達到可以上線的程度，整個流程的節奏就會明顯放慢。我是否也會經歷同樣的模式呢？


## 使用 Gemini Pro 2.5

第一步，是把第二個 GitHub issue 的網址交給 AI IDE（由 Google 的 Gemini Pro 2.5 驅動），並開啟 Apache Airflow 的根目錄（<https://github.com/apache/airflow>）——沒有指定要編輯哪個檔案。IDE 找出了一個跟 **Python JSON 編碼**有關的 bug，並提議在 [serde.py](https://github.com/apache/airflow/blob/c3a0651b0c3739f5a842b0f49e1a11a0a385e862/airflow-core/src/airflow/serialization/serde.py#L196) 中修正。

```
try:
    import numpy
    if isinstance(o, numpy.generic):
        return o.item()
    if isinstance(o, numpy.ndarray):
        return o.tolist()
except ImportError:
    pass
```

我把這份 patch 提案拿給 TP 看之後，他提出了兩個很實際的問題，釐清了設計上的決策：

1. 為什麼需要檢查 numpy generic？
2. 為什麼會預期出現 ImportError？

AI 分別回答：

1. `numpy.generic` 是大多數 NumPy 純量型別的基底類別。這個 issue 回報的雖然只有 `numpy.float64`，但其他像是 `numpy.int64`、`numpy.bool_` 等 NumPy 型別，因為都不是標準的 Python 型別，也會造成同樣的 JSON 序列化錯誤。
2. numpy 並不是 Airflow 必要的核心相依套件。

看完 AI 產生的回答後，TP 表示這個解法似乎不夠完整，建議再深入挖掘。（當維護者沒有直接指引具體答案時，這是很典型的反應。）

值得注意的是，AI 最新的回答似乎幫助 TP 更清楚地理解了這個問題。他新增了一則[留言](https://github.com/apache/airflow/issues/53474#issuecomment-3342231243)，向 issue 回報者釐清錯誤訊息。

在 TP 回覆之後，Gemini Pro 2.5 就生不出其他修正方案了。由於得到的指引太有限，AI 開始鬼打牆，一再把同樣的修改套用到好幾個檔案上。我累壞了，只好先去吃午餐，讓腦袋清醒一下。

**為什麼我不向 TP 多要一些提示**？我的目標是讓 AI 表現得像個工程師——嘗試正確的解法，或是主動提問釐清。然而在這個案例中，模型卻一直堅持同一套錯誤的修正。


## 使用 Sonnet 4.5

這時我改用 Claude 網頁版上的 Sonnet 4.5（完整對話可以看[這裡](https://claude.ai/share/868ccd0c-e3d5-40a7-a48c-71c942be0ea4)）。我沒有把 Gemini 做過的任何東西交給 Sonnet，而是請它從頭來過：先找出根本原因，再提出修正方案。

Sonnet 同樣認定根本原因是 JSON 編碼的 bug，並給出了一套完整的解法。它建議在 `airflow/utils/asset_helpers.py` 加入一個輔助函式 `normalize_asset_metadata`，在儲存 metadata 之前先將它正確地序列化。

```python
def normalize_asset_metadata(metadata_dict: Dict[str, Any]) -> Dict[str, Any]:
    """
    Normalize Asset metadata to ensure JSON serializability.
    This function should be called before creating AssetMetadata objects.
    
    Location to integrate: airflow/assets.py or wherever AssetMetadata is created
    """
    def _normalize_value(value: Any) -> Any:
        if isinstance(value, dict):
            return {k: _normalize_value(v) for k, v in value.items()}
        elif isinstance(value, (list, tuple)):
            return [_normalize_value(item) for item in value]
        elif isinstance(value, np.integer):
            return int(value)
        elif isinstance(value, np.floating):
            return float(value)
        elif isinstance(value, np.bool_):
            return bool(value)
        elif isinstance(value, np.ndarray):
            return value.tolist()
        elif isinstance(value, np.complexfloating):
            return {"real": float(value.real), "imag": float(value.imag)}
        else:
            return value
    
    return _normalize_value(metadata_dict)
```

TP 認為 Sonnet 的解法已經夠全面了。接著他請我找出新的 **normalize_asset_metadata 輔助函式**該在哪裡套用，並建議把這個函式移到別的目錄。

PS：TP 和 Lee Wei 都指出，把這個輔助函式放在 airflow/utils 並不理想，因為專案的長期規劃（沒有公開的文件記載）最終會需要不同的架構。


## 打包成一個 pull request

我在 AI IDE 中用 Gemini Pro 2.5 找出所有需要套用這個函式的地方，並依照 Sonnet 4.5 的產出改寫相關程式碼。成果就是一個可以直接進入 review 的 [pull request](https://github.com/apache/airflow/pull/56175/files)！

依照我的限制，雖然我沒讀過 issue，卻依然能把這個解法跟我在 Python 資料轉換上的經驗，以及我的一場 PyCon 演講連結起來：[Type Erasure in Python](https://www.youtube.com/watch?v=vhwWcPzvRvk)。

維護者和我都看出了兩種可行的解法：

1. 逐一明確處理每一種特殊型別。
2. 引入一層涵蓋所有型別的通用封裝。

AI 產生的 PR 實作了第一種做法。選擇這個做法的理由，在這則[留言](https://github.com/apache/airflow/issues/53474#issuecomment-3342414047)中有詳細說明。


# 心得

整個任務——找出新函式要套用的地方、更新程式碼，再到送出 pull request——花了不到四個小時。我一大早就開始，完成所有修改後，大約下午 3 點就收工了。

在 PyCon JP Sprint 期間，我用一份[簡報](https://docs.google.com/presentation/d/1Ft5jPegcGFFoOtk1MGjtXkhElb_GN87N1-BUmFH4vEM/edit?slide=id.g384671eb448_17_13#slide=id.g384671eb448_17_13)簡短分享了這次的成果：

```
Title: Blind Bug Fixing with LLM?

- Issue #53474: PR - https://github.com/apache/airflow/pull/56175/files
- Issue: JSON serialization issue for np.float64 in extra.
- Progress: Implemented 1 possible solution + Recognized other solutions.
- Next step: Core dev to follow-up the best solutions. 
- LLM limitations
  - Core dev identifies the issue that LLM may be able to solve.
  - Dev needs help from core dev to know if the LLM result is on the right track.
  - The final decision still needs to be continued by humans.
  - Preparing this slide needs context beyond the context I had during vibe coding.

Takeaways: LLM can create a PR even without any project setup and repro.
```

這次經驗展現了「vibe coding」的威力，同時也凸顯出人類溝通不可或缺的角色。即使到了 2025 年，AI 依然很難對開源專案做出有意義的貢獻，因為它缺乏對人類經驗的脈絡理解。當被要求釐清模稜兩可的需求時，它同樣力有未逮。一個很有潛力的做法，是把同一個問題拋給多個模型，再協調它們彼此合作，讓每個模型補足其他模型的盲點。隨著 AI 持續快速演進，我打算定期回頭檢視這個策略。

> 在 [EuroPython 的閉幕座談](https://youtu.be/Sf2AqQ5a38Y?si=AW0btcqM5yrItC7l&t=2645)中，Brett Cannon 被問到：「你認為 AI 會對維護者造成風險嗎？」他回答：「不會——我認為渴望與他人互動、建立連結，本來就是人性的一部分。」

到了 2025 年，我體認到 AI 仍然無法企及人類貢獻的深度與細膩。不過，我也不確定距離那個里程碑還有多遠。無論我偏向樂觀還是悲觀，我都相信它可能會比我們預期的更早到來。
