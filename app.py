import os
import sys
import streamlit as st
import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns
import shap
from main_pipeline import main
# Ensure backend directory is in python path
backend_path = os.path.join(os.path.dirname(__file__), "backend")
if backend_path not in sys.path:
    sys.path.insert(0, backend_path)

from main_pipeline import main

st.title("ML Reliability Analyzer")

st.write("Upload a dataset to analyze ML reliability")

uploaded_file = st.file_uploader("Upload CSV file", type=["csv"])

if uploaded_file is not None:

    df = pd.read_csv(uploaded_file)

    st.subheader("Dataset Preview")
    st.write(df.head())

    st.subheader("Missing Values")
    st.write(df.isnull().sum())

    if st.button("Run Reliability Analysis"):

        with st.spinner("Running ML reliability analysis..."):
            results = main(df)

        st.success("Analysis Completed")

        # -----------------------------
        # Model Metrics
        # -----------------------------
        st.subheader("Model Metrics")
        st.write(results.get("metrics", {}))

        if results.get("metrics"):
            metrics_df = pd.DataFrame(
                results["metrics"].items(),
                columns=["Metric", "Score"]
            )

            fig, ax = plt.subplots()
            sns.barplot(data=metrics_df, x="Metric", y="Score", ax=ax)
            ax.set_ylim(0, 1)
            st.pyplot(fig)

        # -----------------------------
        # Failure Risk
        # -----------------------------
        st.subheader("Failure Risk Score")
        st.write(results.get("risk"))

        # -----------------------------
        # Detected Issues
        # -----------------------------
        st.subheader("Detected Issues")
        issues = results.get("issues", [])
        if issues:
            for issue in issues:
                st.write("-", issue)
        else:
            st.write("No critical issues detected.")

        # -----------------------------
        # Recommendations
        # -----------------------------
        st.subheader("Recommended Improvements")
        recs = results.get("recommendations", [])
        if recs:
            for rec in recs:
                st.write("-", rec)
        else:
            st.write("No recommendations needed.")

        # -----------------------------
        # Dataset Drift Score
        # -----------------------------
        st.subheader("Dataset Drift Score")
        st.write(results.get("drift_score"))

        if results.get("drift_features"):
            st.subheader("Drifted Features")
            for f in results["drift_features"]:
                st.write("-", f)

        if results.get("drift_scores"):
            drift_df = pd.DataFrame(
                results["drift_scores"].items(),
                columns=["Feature", "p_value"]
            )

            fig4, ax4 = plt.subplots()
            sns.barplot(
                data=drift_df.sort_values("p_value"),
                x="p_value",
                y="Feature",
                ax=ax4
            )
            ax4.axvline(0.05, color="red", linestyle="--")
            st.pyplot(fig4)

        # -----------------------------
        # Feature Importance Chart
        # -----------------------------
        if results.get("top_features"):
            st.subheader("Top Important Features")

            feature_df = pd.DataFrame(
                results["top_features"].items(),
                columns=["Feature", "Importance"]
            )

            fig2, ax2 = plt.subplots()
            sns.barplot(
                data=feature_df,
                y="Feature",
                x="Importance",
                ax=ax2
            )
            st.pyplot(fig2)

        # -----------------------------
        # SHAP Explainability
        # -----------------------------
        if results.get("shap_values") is not None and results.get("sample_data") is not None:
            try:
                st.subheader("Model Explainability (SHAP)")
                shap_values = results["shap_values"]
                sample_data = pd.DataFrame(results["sample_data"])

                plt.clf()
                shap.summary_plot(
                    shap_values,
                    sample_data,
                    show=False
                )
                st.pyplot(plt.gcf())
            except Exception as e:
                st.write("SHAP visualization unavailable:", e)