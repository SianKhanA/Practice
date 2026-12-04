import type { DayLink, DayOutline } from "./day-types";

const insurance: DayLink = {
  label: "Medical Insurance Cost Project.ipynb",
  url: "https://github.com/SianKhanA/medical-insurance-cost-prediction/blob/main/notebooks/Medical%20Insurance%20Cost%20Project.ipynb",
};
const insuranceData: DayLink = {
  label: "insurance.csv",
  url: "https://github.com/SianKhanA/medical-insurance-cost-prediction/blob/main/data/insurance.csv",
};
const churn: DayLink = {
  label: "SianAKhan.ipynb",
  url: "https://github.com/SianKhanA/ai-customer-churn-reduction/blob/main/SianAKhan.ipynb",
};
const pitfalls: DayLink = { label: "Scikit-learn common pitfalls", url: "https://scikit-learn.org/stable/common_pitfalls.html" };
const statQuest = (topic: string, query: string): DayLink => ({
  label: `StatQuest · ${topic}`,
  url: `https://www.youtube.com/results?search_query=${query}`,
});

export const insuranceDays: readonly DayOutline[] = [
  {
    title: "Python, Pandas, and data exploration",
    steps: [
      [10, "Read your insurance project’s README. Write down what the model predicts and who could use that estimate."],
      [15, "Open your notebook and insurance.csv. Identify charges as the target and list the numerical and categorical inputs."],
      [25, "Run head(), describe(), info(), groupby(), isnull(), and get_dummies() on the existing data. Note anything that changes the number or type of columns."],
      [10, "Compare charges by smoking status and look at how BMI relates to charges within those groups."],
    ],
    outcome: "Save a short dataset summary, a grouped charges table, and one observation about BMI or smoking status.",
    checkpoints: ["Why is predicting charges a regression problem?", "Which inputs need encoding, and what would it take to establish causation from an observed association?"],
    links: [insurance, insuranceData, { label: "Kaggle Learn · Pandas", url: "https://www.kaggle.com/learn/pandas" }],
  },
  {
    title: "Linear regression and preprocessing",
    steps: [
      [15, "Review how linear regression uses coefficients and an intercept to predict a continuous value."],
      [15, "Trace the train/test split and standardization. Write down which rows are allowed to determine the scaler’s mean and variance."],
      [20, "Review LinearRegression.fit() and predict(). Find the scaler.fit_transform(X_train) line and check whether its output is assigned or discarded."],
      [10, "Pick one coefficient and explain it using the feature’s units and the other inputs held fixed. Test the scaling correction in a local notebook copy."],
    ],
    outcome: "Save a corrected train/test scaling cell and explain why training and test data must use the same fitted transform.",
    checkpoints: ["What happens if fit_transform returns a scaled matrix but X_train still points to the original data?"],
    links: [insurance, statQuest("Linear Regression", "statquest+linear+regression")],
  },
  {
    title: "Polynomial regression and evaluation metrics",
    steps: [
      [15, "Use a small example to see how squared features and pairwise products represent curved relationships."],
      [15, "Find PolynomialFeatures(degree=2). Trace where its transform and the scaler are fitted, then identify any test-side fit_transform call."],
      [20, "Calculate MAE, MSE, RMSE, and R² on one set of predictions. Record which metrics use the same units as charges."],
      [10, "Compare the linear and polynomial models on the same split. Write one reason a higher-degree fit can overfit."],
    ],
    outcome: "Save a small metric table and replace the polynomial test scaler’s fit_transform with transform in your notebook copy.",
    checkpoints: ["Which observations supplied the fitted scaling values?", "Which metric penalizes a few large errors more heavily?"],
    links: [insurance, { label: "Scikit-learn · PolynomialFeatures", url: "https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.PolynomialFeatures.html" }],
  },
  {
    title: "Regularization and hyperparameter tuning",
    steps: [
      [15, "Describe what overfitting and underfitting look like on training and validation data. Relate both to bias and variance."],
      [20, "Compare Ridge, Lasso, and Elastic Net. Write down which penalty each uses and what happens to coefficients."],
      [15, "Find the notebook’s GridSearchCV parameter grid. Mark any l1_ratio candidates outside the allowed range from 0 to 1."],
      [10, "Explain what alpha, l1_ratio, and five-fold cross-validation control. Draft a small, valid grid for the next session."],
    ],
    outcome: "Keep a valid Elastic Net grid and a short rationale for selecting parameters with validation folds.",
    checkpoints: ["Why did the earlier grid’s 1.2 and 1.5 values fail?", "Which value controls overall penalty strength and which controls the L1 and L2 mix?"],
    links: [insurance, statQuest("Ridge, Lasso, and Elastic Net", "statquest+ridge+lasso+elastic+net")],
  },
  {
    title: "Repair and rerun the insurance notebook",
    steps: [
      [10, "Make a local copy of the notebook and record its split and baseline scores, where available."],
      [25, "Apply the two scaling corrections and remove invalid l1_ratio values. If you have spare time, put fitted preprocessing inside a scikit-learn pipeline."],
      [15, "Run the corrected models on the fixed split and record each held-out MAE and RMSE."],
      [10, "Inspect the residuals. Note one pattern or limitation and explain why a corrected estimate can be worse than an earlier one."],
    ],
    outcome: "Save the corrected copy, before/after metrics when comparable, and one observation from the residual plot.",
    checkpoints: ["Can another person reproduce the comparison from your split, settings, and notebook copy?"],
    links: [insurance, pitfalls],
  },
];

export const churnDays: readonly DayOutline[] = [
  {
    title: "Churn data cleaning and exploratory analysis",
    steps: [
      [10, "Read the project README and explain what counts as churn and why the business wants to predict it."],
      [15, "Trace the inner join of Record.csv and Client.csv on Customer_ID. Check which customers can disappear in that join."],
      [20, "Review missing-value handling, median imputation, and encoding. Inspect groupby('churn')['rev_Mean'] and the normalized churn counts."],
      [15, "Interpret the five main EDA findings. Use saved notebook outputs if you no longer have access to the original restricted data."],
    ],
    outcome: "Save a short data-flow sketch and five findings with the comparison or statistic behind each one.",
    checkpoints: ["What is the denominator of the churn rate after the join?", "Which preprocessing needs to be fitted on training rows?"],
    links: [churn],
  },
  {
    title: "Logistic regression and thresholds",
    steps: [
      [20, "Review how the sigmoid maps a model score to an estimated probability of churn."],
      [15, "Trace your logistic regression cells from training to the predictions and locate where class predictions are used."],
      [15, "Compare predict() and predict_proba(). Use probabilities 0.25, 0.55, and 0.85 and label them at thresholds 0.50 and 0.70."],
      [10, "Explain what a threshold changes. Read any convergence warning and note whether scaling or more iterations fits the observed problem."],
    ],
    outcome: "Save your two sets of labels and explain why model scores and business decisions can be evaluated separately.",
    checkpoints: ["What happens to the customer with a score of 0.55 when the threshold rises from 0.50 to 0.70?"],
    links: [churn, statQuest("Logistic Regression", "statquest+logistic+regression")],
  },
  {
    title: "Decision trees and Random Forest",
    steps: [
      [15, "Draw one decision-tree split for a churn feature. Label which customers go left and right."],
      [15, "Review Gini impurity and entropy and work through a small mixed-node example."],
      [15, "Explain how bootstrapping, bagging, and random feature subsets produce different trees and how their predictions are combined."],
      [15, "Review your RandomForestClassifier and feature importance. Explain n_estimators=100, random_state=0, class_weight='balanced', max_depth, and min_samples_leaf."],
    ],
    outcome: "Save a sketch of an example split and a short explanation of how the parameters affect fit, reproducibility, and interpretation.",
    checkpoints: ["Why can combining many decorrelated trees reduce variance?", "What can feature importance tell you about prediction, and what causal claims would require more evidence?"],
    links: [churn, statQuest("Random Forest", "statquest+random+forest")],
  },
  {
    title: "Classification evaluation metrics",
    steps: [
      [15, "Draw a confusion matrix for churn. Give an example of a false positive and a missed churner."],
      [20, "Calculate accuracy, precision, recall, and F1 from the matrix and explain which error each measure emphasizes."],
      [15, "Review ROC and ROC-AUC. Trace how two thresholds move the true-positive and false-positive rates."],
      [10, "Compare logistic regression with Random Forest using the saved churn results. Consider what you can conclude from an ROC-AUC around 0.666."],
    ],
    outcome: "Write a comparison of both models and choose a metric for the case where missing a potential churner is expensive.",
    checkpoints: ["How can precision and recall change when you lower the threshold?", "What additional evaluation would make a small ROC-AUC difference more convincing?"],
    links: [churn, { label: "Google ML Crash Course · Classification", url: "https://developers.google.com/machine-learning/crash-course/classification" }],
  },
  {
    title: "Data leakage and model reliability",
    steps: [
      [15, "Define data leakage. List one way information available only after the outcome can enter a feature."],
      [15, "Review train/test splitting and stratification. Check what class proportions you expect each split to preserve."],
      [20, "Audit where the notebook fills missing numeric values with medians. Check whether it computes them before the split and sketch a train-only imputer in a pipeline."],
      [10, "Use the FlyRank leakage checklist to write three improvements for a future version of the churn notebook."],
    ],
    outcome: "Save three actionable evaluation changes and identify where imputation should be fitted.",
    checkpoints: ["Why is an unsupervised median calculation still a leakage risk if test rows influence it?"],
    links: [churn, { label: "FlyRank · Feature Vector and Leakage Check", url: "https://github.com/SianKhanA/FlyRank-ML-Internship/blob/main/work/notebooks/w03_feature_leakage_check.ipynb" }, pitfalls],
  },
];

const keshav: DayLink = { label: "S. Keshav · How to Read a Paper", url: "https://cs.uwaterloo.ca/~brecht/courses/Perf-Eval-Shared/readings/keshav-paper-reading.pdf" };
const zotero: DayLink = { label: "Zotero and its browser connector", url: "https://www.zotero.org/download/" };

export const firstResearchDays: readonly (readonly DayOutline[])[] = [
  [
    {
      title: "Research fundamentals and Zotero",
      steps: [
        [15, "Distinguish a research question, research project, literature review, and paper. Write a one-line example of each."],
        [15, "Install Zotero and its browser connector. Make collections for Applied ML, NLP, and LLM/RAG."],
        [20, "Read S. Keshav’s How to Read a Paper. Write down what you will look for on each of the three passes."],
        [10, "Create ML-and-Research with ML-Revision, Research, and Weekly-Progress folders. Inside Research, add Papers, Paper-Notes, Literature-Review, and Research-Ideas."],
      ],
      outcome: "Set up a working reading and notes system and be able to explain the first step in the research process.",
      links: [zotero, keshav],
    },
    {
      title: "Read Breiman’s Random Forests paper",
      steps: [
        [10, "Read the title and abstract. Write down the paper’s question before opening the results."],
        [15, "Read the introduction and locate the main contribution."],
        [15, "Inspect the methodology and skim the results. Mark a figure or comparison as evidence."],
        [10, "Read the concluding discussion and note one claim or limitation."],
        [10, "Summarize the contribution in your own words and record an open question for later."],
      ],
      outcome: "Save your first paper summary with its question, contribution, supporting evidence, and one point to revisit.",
      checkpoints: ["How does a forest differ from one decision tree?", "What evidence in the paper supports its approach?"],
      links: [{ label: "Leo Breiman · Random Forests (2001)", url: "https://doi.org/10.1023/A:1010933404324" }, keshav],
    },
  ],
  [
    {
      title: "Explore NLP and RAG papers",
      steps: [
        [15, "Open Google Scholar and ACL Anthology. Compare the results for one query across both search tools."],
        [15, "Search for explainable ML evaluation, Bangla NLP, multilingual information retrieval, and retrieval-augmented generation evaluation."],
        [20, "Read the abstract and introduction of Lewis et al.’s RAG paper. Explain what is retrieved and how it helps answer a question."],
        [10, "Save three useful papers in Zotero and add a sentence about why each one is relevant."],
      ],
      outcome: "Save three references and a short summary of the problem the original RAG paper addresses.",
      checkpoints: ["What information does retrieval provide to the generator?"],
      links: [
        { label: "Google Scholar", url: "https://scholar.google.com/" },
        { label: "ACL Anthology", url: "https://aclanthology.org/" },
        { label: "Lewis et al. · Retrieval-Augmented Generation", url: "https://arxiv.org/abs/2005.11401" },
      ],
    },
    {
      title: "Draft research questions and reflect",
      steps: [
        [15, "Review your notes on Random Forests and the RAG paper. Identify the research question and evidence in each."],
        [15, "Open the FlyRank research-question notebook. Trace how a broad area turns into a focused question."],
        [20, "Draft three questions. Try comparing imputation methods, evaluating multilingual embeddings for Bangla search, and measuring how chunk size affects retrieval."],
        [10, "Review the past two weeks. Write what you can now explain, one skill to revisit, and which question interests you enough to read about next."],
      ],
      outcome: "Keep three candidate questions and a two-week reflection. For each question, name something you could measure.",
      checkpoints: ["Can you name a dataset or source of examples, a comparison, and a metric for each idea?"],
      links: [{ label: "FlyRank · Research Question Notebook", url: "https://github.com/SianKhanA/FlyRank-ML-Internship/blob/main/work/notebooks/w01_research_question.ipynb" }],
    },
  ],
];
