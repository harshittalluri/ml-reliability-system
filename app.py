import streamlit as st
import pandas as pd
from main_pipeline import main
import matplotlib.pyplot as plt
import seaborn as sns
import shap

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
        st.write(results["metrics"])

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
        st.write(results["risk"])

        # -----------------------------
        # Detected Issues
        # -----------------------------
        st.subheader("Detected Issues")

        for issue in results["issues"]:
            st.write("-", issue)

        # -----------------------------
        # Recommendations
        # -----------------------------
        st.subheader("Recommended Improvements")

        for rec in results["recommendations"]:
            st.write("-", rec)

            
        st.subheader("Dataset Drift Score")

        st.write(results["drift_score"])
        if results["drift_features"]:

            st.subheader("Drifted Features")

            for f in results["drift_features"]:
                st.write("-", f)

        

        if results["drift_scores"]:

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
        if results["top_features"]:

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
        if results.get("shap_values") is not None:

            st.subheader("Model Explainability (SHAP)")

            shap_values = results["shap_values"]
            sample_data = results["sample_data"]

            plt.clf()

            shap.summary_plot(
                shap_values,
                sample_data,
                show=False
            )

            st.pyplot(plt.gcf())