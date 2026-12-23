import java.util.*;

public class Main {
    static void rev(char[] s, int i, int j) {
        if (i >= j) return;                 // 0 or 1 letters left
        char t = s[i]; s[i] = s[j]; s[j] = t;
        rev(s, i + 1, j - 1);               // the middle
    }

    public static void main(String[] args) {
        char[] s = new Scanner(System.in).next().toCharArray();
        rev(s, 0, s.length - 1);
        System.out.println(new String(s));
    }
}
