import java.io.*;

public class Main {
    static boolean vowel(char c) { return "aeiouAEIOU".indexOf(c) >= 0; }

    public static void main(String[] args) throws IOException {
        char[] s = new BufferedReader(new InputStreamReader(System.in)).readLine().trim().toCharArray();
        int lo = 0, hi = s.length - 1;
        while (lo < hi) {
            if (!vowel(s[lo])) lo++;
            else if (!vowel(s[hi])) hi--;
            else { char t = s[lo]; s[lo++] = s[hi]; s[hi--] = t; }
        }
        System.out.println(new String(s));
    }
}
