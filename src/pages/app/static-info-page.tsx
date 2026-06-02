import { Text, View } from "react-native";

import { AccountPageShell } from "@/pages/account/account-page-shell";
import { accountPageStyles as styles } from "@/pages/account/account-page-styles";

type StaticInfoSection = {
  body: string[];
  title: string;
};

type StaticInfoPageProps = {
  sections: StaticInfoSection[];
  subtitle: string;
  title: string;
};

export function StaticInfoPage({ sections, subtitle, title }: StaticInfoPageProps) {
  return (
    <AccountPageShell title={title} subtitle={subtitle}>
      <View style={styles.staticInfoList}>
        {sections.map((section) => (
          <View key={section.title} style={styles.staticInfoCard}>
            <Text style={styles.staticInfoTitle}>{section.title}</Text>
            {section.body.map((paragraph) => (
              <Text key={paragraph} style={styles.staticInfoText}>
                {paragraph}
              </Text>
            ))}
          </View>
        ))}
      </View>
    </AccountPageShell>
  );
}
